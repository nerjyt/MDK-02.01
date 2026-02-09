from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from django.views.generic import ListView, DetailView, CreateView, TemplateView, UpdateView
from django.db import models

from .models import Ticket, Comment, User, Category
from .forms import ProfileForm


class TicketListView(LoginRequiredMixin, ListView):
    model = Ticket
    template_name = "tickets/ticket_list.html"
    context_object_name = "tickets"
    paginate_by = 20

    def get_queryset(self):
        qs = super().get_queryset().select_related("user", "assigned_to", "category")

        status = self.request.GET.get("status")
        if status:
            qs = qs.filter(status=status)

        priority = self.request.GET.get("priority")
        if priority:
            qs = qs.filter(priority=priority)

        category = self.request.GET.get("category")
        if category:
            qs = qs.filter(category_id=category)

        q = self.request.GET.get("q")
        if q:
            qs = qs.filter(models.Q(title__icontains=q) | models.Q(description__icontains=q))

        return qs.order_by("-created_at")

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        ctx["current_status"] = self.request.GET.get("status", "")
        ctx["current_priority"] = self.request.GET.get("priority", "")
        ctx["current_category"] = self.request.GET.get("category", "")
        ctx["current_query"] = self.request.GET.get("q", "")
        ctx["categories"] = Category.objects.all().order_by("name")
        return ctx


class TicketDetailView(LoginRequiredMixin, DetailView):
    model = Ticket
    template_name = "tickets/ticket_detail.html"
    context_object_name = "ticket"


class TicketCreateView(LoginRequiredMixin, CreateView):
    model = Ticket
    fields = ["title", "description", "priority", "category"]
    template_name = "tickets/ticket_form.html"
    success_url = reverse_lazy("ticket_list")

    def form_valid(self, form):
        form.instance.user = self.request.user
        form.instance.status = "Новая"
        return super().form_valid(form)


class CommentCreateView(LoginRequiredMixin, CreateView):
    model = Comment
    fields = ["text"]
    template_name = "tickets/comment_form.html"

    def form_valid(self, form):
        ticket_id = self.kwargs.get("pk")
        form.instance.ticket_id = ticket_id
        form.instance.user = self.request.user
        return super().form_valid(form)

    def get_success_url(self):
        return reverse_lazy("ticket_detail", kwargs={"pk": self.kwargs.get("pk")})


class ProfileView(LoginRequiredMixin, TemplateView):
    template_name = "tickets/profile.html"

    def get_context_data(self, **kwargs):
        ctx = super().get_context_data(**kwargs)
        user = self.request.user
        ctx["user_obj"] = user
        ctx["is_admin"] = user.is_staff or user.is_superuser
        ctx["tickets_created_count"] = user.created_tickets.count()
        ctx["tickets_assigned_count"] = user.assigned_tickets.count()
        ctx["comments_count"] = user.comments.count()

        # история тикетов пользователя: и созданные им, и назначенные на него
        ctx["tickets_history"] = (
            Ticket.objects.filter(models.Q(user=user) | models.Q(assigned_to=user))
            .select_related("category", "assigned_to", "user")
            .order_by("-updated_at", "-created_at")
        )

        # статистика по статусам для графика (нужна в первую очередь админу)
        status_counts = (
            user.created_tickets.values("status")
            .order_by("status")
            .annotate(count=models.Count("id"))
        )
        ctx["ticket_status_labels"] = [row["status"] for row in status_counts]
        ctx["ticket_status_values"] = [row["count"] for row in status_counts]
        return ctx


class ProfileUpdateView(LoginRequiredMixin, UpdateView):
    model = User
    form_class = ProfileForm
    template_name = "tickets/profile_edit.html"
    success_url = reverse_lazy("profile")

    def get_object(self, queryset=None):
        return self.request.user
