import React, { useState } from 'react';

type Role = 'user' | 'support' | 'admin';

type View = 'login' | 'register' | 'tickets' | 'ticket-detail';

const App: React.FC = () => {
  const [view, setView] = useState<View>('login');
  const [role, setRole] = useState<Role | null>(null);

  const handleFakeLogin = (r: Role) => {
    setRole(r);
    setView('tickets');
  };

  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: 24 }}>
      <h1>Ticket System — система управления заявками</h1>

      {view === 'login' && (
        <div>
          <h2>Вход</h2>
          <p>Здесь будет реализация вызова API /api/auth/login.</p>
          <button onClick={() => handleFakeLogin('user')}>Войти как user</button>
          <button onClick={() => handleFakeLogin('support')}>Войти как support</button>
          <button onClick={() => handleFakeLogin('admin')}>Войти как admin</button>
          <p>
            Нет аккаунта?{' '}
            <button onClick={() => setView('register')}>Зарегистрироваться</button>
          </p>
        </div>
      )}

      {view === 'register' && (
        <div>
          <h2>Регистрация</h2>
          <p>Здесь будет форма для /api/auth/register.</p>
          <button onClick={() => setView('login')}>Уже есть аккаунт</button>
        </div>
      )}

      {view === 'tickets' && (
        <div>
          <h2>Заявки</h2>
          <p>Роль: {role}</p>
          <p>Здесь будет список заявок с API /api/tickets.</p>
          <button onClick={() => setView('ticket-detail')}>Открыть пример заявки</button>
        </div>
      )}

      {view === 'ticket-detail' && (
        <div>
          <h2>Детали заявки</h2>
          <p>Здесь будут данные по /api/tickets/:id и комментарии.</p>
          <button onClick={() => setView('tickets')}>Назад к списку</button>
        </div>
      )}
    </div>
  );
};

export default App;
