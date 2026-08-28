const startButton = document.querySelector('#start-button');
const statusMessage = document.querySelector('#status-message');

startButton.addEventListener('click', () => {
  statusMessage.textContent = 'Próximo paso: crear la pantalla de inicio de sesión.';
});
