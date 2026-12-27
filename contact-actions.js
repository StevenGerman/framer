(() => {
  const defaultWhatsAppMessage = 'Hola, necesito un cerrajero.';
  const getPhoneNumber = () => ['3435', '454', '711'].join('');

  const openWhatsApp = (message = defaultWhatsAppMessage) => {
    const url = `https://wa.me/549${getPhoneNumber()}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener');
  };

  const startCall = () => {
    const link = document.createElement('a');
    link.href = `tel:+549${getPhoneNumber()}`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
  };

  window.openBusinessWhatsApp = openWhatsApp;

  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const button = event.target.closest('button[data-contact-action]');
    if (!button) return;

    if (button.dataset.contactAction === 'whatsapp') {
      openWhatsApp(button.dataset.contactMessage || defaultWhatsAppMessage);
    } else if (button.dataset.contactAction === 'call') {
      startCall();
    }
  });
})();
