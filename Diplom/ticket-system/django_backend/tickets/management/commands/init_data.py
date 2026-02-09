from django.core.management.base import BaseCommand

from tickets.models import Role, Category


class Command(BaseCommand):
    help = "Create initial roles and categories"

    def handle(self, *args, **options):
        roles = ["user", "support", "admin"]
        for name in roles:
            Role.objects.get_or_create(name=name)

        categories = [
            "Техника",
            "Программное обеспечение",
            "Сеть",
            "Доступы",
            "Другое",
        ]
        for name in categories:
            Category.objects.get_or_create(name=name)

        self.stdout.write(self.style.SUCCESS("Initial roles and categories created"))
