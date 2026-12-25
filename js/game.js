function initPetGame({photo, playMeow, pulse, burst}) {
  const button = document.querySelector('#pet');
  const score = document.querySelector('#strokes');
  const reaction = document.querySelector('#reaction');
  const milestones = {
    1: ['Мяу', 54],
    5: ['Ему нравится', 134],
    10: ['Кот доволен', 82],
    25: ['Ты официально кототерапевт', 85],
    50: [gift.name + ', отпусти кота', 47],
    100: ['Кот достиг просветления', 88]
  };
  let count = 0;
  button.addEventListener('click', () => {
    score.textContent = ++count;
    pulse(button);
    if (!milestones[count]) return;
    const [text, image] = milestones[count];
    button.querySelector('img').src = photo(image);
    reaction.textContent = text;
    playMeow();
    if (count === 100) burst(button, 'confetti');
  });
}
