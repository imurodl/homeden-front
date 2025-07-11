import React from 'react';
import ContactSection from '../components/ContactSection';

export default function Contact() {
  return (
    <div style={styles.wrapper}>
      <ContactSection />
    </div>
  );
}

const styles = {
  wrapper: {
    background: '#f8fafc',
    minHeight: '100vh',
  },
};