import React, { useState } from 'react';
import Header from './Header';
import { useAuth } from '../context/AuthContext';
import Footer from './Footer';
import ChatbotWidget from './ChatbotWidget';

export default function Layout({ children }) {
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <Header onToggleChatbot={() => setChatOpen((prev) => !prev)} />
      {import.meta.env.PROD && (
        <aside className="demo-notice">
          Demo only. Use made-up details. Accounts, photos and bookings reset when the free server sleeps or restarts. Download plans to keep them.
        </aside>
      )}
      <main>{children}</main>
      <Footer />
      {user && <ChatbotWidget key={user.id} open={chatOpen} onClose={() => setChatOpen(false)} />}
    </>
  );
}
