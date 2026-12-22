document.addEventListener('DOMContentLoaded', () => {
  const muteBtn = document.getElementById('muteBtn');
  if (muteBtn) {
    muteBtn.textContent = FungAudio.isMuted() ? '🔇' : '🔊';
    muteBtn.addEventListener('click', () => {
      const m = FungAudio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      if (!m) FungAudio.click();
    });
  }

  document.querySelectorAll('.active-card').forEach((card) => {
    card.addEventListener('click', (e) => {
      const href = card.dataset.href;
      if (!href) return;
      e.preventDefault();
      FungAudio.click();
      document.body.classList.add('page-exit');
      setTimeout(() => {
        window.location.href = href;
      }, 210);
    });
  });
});