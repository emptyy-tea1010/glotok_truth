(function (global) {
  'use strict';

  var MAX_DIALOG = 200;
  var HINTS_PER_ROUND = 3;

  function createModel(storage, rng) {
    var state = null;

    function getCurrentGuest() {
      return global.GameData.GUESTS[state.guestIndex];
    }

    function getCurrentRound() {
      return getCurrentGuest().rounds[state.currentRound];
    }

    function createInitialState() {
      return {
        guestIndex: 0,
        currentRound: 0,
        guestBeer: 0,
        barBeer: 0,
        clues: [],
        hintsUsed: 0,
        selectedOption: null,
        disabledOptions: [],
        dialog: [],
        lastStoryIndex: -1,
        screen: 'bar'
      };
    }

    function validateAndRestore(saved) {
      var guests = global.GameData.GUESTS;
      var guestIdx = typeof saved.guestIndex === 'number' ? saved.guestIndex : 0;
      guestIdx = Math.max(0, Math.min(guestIdx, guests.length - 1));

      var g = guests[guestIdx];
      var roundIdx = typeof saved.currentRound === 'number' ? saved.currentRound : 0;
      roundIdx = Math.max(0, Math.min(roundIdx, g.rounds.length - 1));

      var guestBeer = typeof saved.guestBeer === 'number' ? saved.guestBeer : 0;
      guestBeer = Math.max(0, Math.min(guestBeer, g.correctToSolve));

      var barBeer = typeof saved.barBeer === 'number' ? saved.barBeer : 0;
      barBeer = Math.max(0, Math.min(barBeer, g.barBeers));

      var clues = Array.isArray(saved.clues) ? saved.clues.slice(0, HINTS_PER_ROUND) : [];
      var hintsUsed = typeof saved.hintsUsed === 'number' ? saved.hintsUsed : 0;
      hintsUsed = Math.max(0, Math.min(hintsUsed, HINTS_PER_ROUND));

      var selectedOption = typeof saved.selectedOption === 'number' ? saved.selectedOption : null;
      if (selectedOption !== null) {
        var round = g.rounds[roundIdx];
        if (selectedOption < 0 || selectedOption >= round.options.length) {
          selectedOption = null;
        }
      }

      var disabledOptions = Array.isArray(saved.disabledOptions) ? saved.disabledOptions.slice() : [];
      var dialog = Array.isArray(saved.dialog) ? saved.dialog : [];
      var lastStoryIndex = typeof saved.lastStoryIndex === 'number' ? saved.lastStoryIndex : -1;

      var screen = saved.screen;
      if (screen !== 'bar' && screen !== 'reveal' && screen !== 'drunk' && screen !== 'final') {
        screen = 'bar';
      }

      return {
        guestIndex: guestIdx,
        currentRound: roundIdx,
        guestBeer: guestBeer,
        barBeer: barBeer,
        clues: clues,
        hintsUsed: hintsUsed,
        selectedOption: selectedOption,
        disabledOptions: disabledOptions,
        dialog: dialog,
        lastStoryIndex: lastStoryIndex,
        screen: screen
      };
    }

    function loadState() {
      var saved = storage.load();
      if (saved && typeof saved === 'object') {
        state = validateAndRestore(saved);
      } else {
        state = createInitialState();
        addMsg('sys', 'Добро пожаловать в бар «Глоток правды». ' + getCurrentGuest().name + ' за стойкой.');
      }
    }

    function saveState() {
      storage.save(state);
    }

    function addMsg(who, text) {
      state.dialog.push({ who: who, text: text });
      if (state.dialog.length > MAX_DIALOG) {
        state.dialog.shift();
      }
    }

    function getGuestStateLabel() {
      var g = getCurrentGuest();
      if (state.guestBeer <= 0) return 'Трезв и собран';
      if (state.guestBeer < g.correctToSolve) return 'Подшофе';
      return 'В ауте';
    }

    function getBarStateLabel() {
      var g = getCurrentGuest();
      if (state.barBeer <= 0) return 'Трезв и собран';
      if (state.barBeer === 1) return 'На грани';
      if (state.barBeer < g.barBeers) return 'Подшофе';
      return 'В дрова';
    }

    function deepClone(obj) {
      return JSON.parse(JSON.stringify(obj));
    }

    function getState() {
      return deepClone(state);
    }

    function onHint() {
      var round = getCurrentRound();
      if (state.hintsUsed >= HINTS_PER_ROUND || state.hintsUsed >= round.clues.length) {
        return { action: 'none', state: getState() };
      }
      var clue = round.clues[state.hintsUsed];
      state.clues.push(clue);
      state.hintsUsed += 1;
      addMsg('sys', 'Зацепка ' + state.hintsUsed + '/' + HINTS_PER_ROUND + ': ' + clue);
      saveState();
      return { action: 'hint_updated', state: getState() };
    }

    function onSelectOption(index) {
      var round = getCurrentRound();
      if (typeof index !== 'number' || index < 0 || index >= round.options.length) {
        return { action: 'invalid', state: getState() };
      }
      if (state.disabledOptions.indexOf(index) !== -1) {
        return { action: 'invalid', state: getState() };
      }
      state.selectedOption = index;
      saveState();
      return { action: 'option_selected', state: getState() };
    }

    function onReveal() {
      if (state.selectedOption === null) {
        addMsg('sys', 'Сначала выберите вариант разгадки.');
        saveState();
        return { action: 'no_selection', state: getState() };
      }

      var guest = getCurrentGuest();
      var round = getCurrentRound();
      var chosenIndex = state.selectedOption;
      var chosenText = round.options[chosenIndex];
      var guestReply = round.replies[chosenIndex];
      var isCorrect = chosenIndex === round.correct;

      addMsg('bar', 'Ты ' + (isCorrect ? 'уверен' : 'предполагаешь') + ': «' + chosenText + '»');
      addMsg('guest', guestReply);

      if (isCorrect) {
        state.guestBeer += 1;
        if (state.guestBeer >= guest.correctToSolve) {
          addMsg('sys', 'Тайна раскрыта: ' + guest.truth);
          addMsg('guest', guest.farewell);
          state.screen = 'reveal';
          saveState();
          return { action: 'reveal', state: getState() };
        } else {
          addMsg('sys', 'Гость делает глоток. Переходим к следующему вопросу.');
          state.currentRound += 1;
          state.clues = [];
          state.hintsUsed = 0;
          state.selectedOption = null;
          state.disabledOptions = [];
          saveState();
          return { action: 'next_round', state: getState() };
        }
      } else {
        state.barBeer += 1;
        state.disabledOptions.push(chosenIndex);
        addMsg('sys', 'Неверно! Бармен делает глоток. ' + getBarStateLabel() + '. Этот вариант отметаем.');
        state.selectedOption = null;

        if (state.barBeer >= guest.barBeers) {
          var idx;
          do {
            idx = Math.floor(rng() * global.GameData.STORIES.length);
          } while (global.GameData.STORIES.length > 1 && idx === state.lastStoryIndex);
          state.lastStoryIndex = idx;
          state.screen = 'drunk';
          saveState();
          return { action: 'drunk', state: getState() };
        }

        saveState();
        return { action: 'wrong_guess', state: getState() };
      }
    }

    function onNextGuest() {
      if (state.guestIndex < global.GameData.GUESTS.length - 1) {
        state.guestIndex += 1;
        state.currentRound = 0;
        state.guestBeer = 0;
        state.barBeer = 0;
        state.clues = [];
        state.hintsUsed = 0;
        state.selectedOption = null;
        state.disabledOptions = [];
        state.dialog = [];
        state.screen = 'bar';
        addMsg('sys', 'Новый гость за стойкой. ' + getCurrentGuest().name + ' смотрит на тебя.');
        saveState();
        return { action: 'next_guest', state: getState() };
      } else {
        state.screen = 'final';
        saveState();
        return { action: 'final', state: getState() };
      }
    }

    function onRestart() {
      state = createInitialState();
      addMsg('sys', 'Новая смена. ' + getCurrentGuest().name + ' за стойкой.');
      saveState();
      return { action: 'restart', state: getState() };
    }

    function buildGuestVM() {
      var g = getCurrentGuest();
      return {
        name: g.name,
        role: g.role,
        level: g.level,
        drink: g.drink,
        legend: g.legend,
        state: getGuestStateLabel(),
        portraitKey: 'guest_' + g.id,
        beerProgress: state.guestBeer,
        beerTotal: g.correctToSolve,
        drinkStage: Math.max(0, Math.min(3, Math.floor((state.guestBeer / g.correctToSolve) * 3)))
      };
    }

    function buildBeersVM() {
      var g = getCurrentGuest();
      return {
        guestFilled: state.guestBeer,
        guestTotal: g.correctToSolve,
        guestLabel: 'до аута ' + g.correctToSolve,
        guestState: state.guestBeer + '/' + g.correctToSolve,
        barFilled: state.barBeer,
        barTotal: g.barBeers,
        barLabel: 'терпит ' + g.barBeers,
        barState: state.barBeer + '/' + g.barBeers
      };
    }

    function buildCluesVM() {
      return {
        clues: state.clues.slice(),
        emptyText: 'Зацепок пока нет — нажмите «Подсказка»'
      };
    }

    function buildDialogVM(autoScroll) {
      return {
        messages: state.dialog.map(function (m) {
          return { who: m.who, text: m.text };
        }),
        autoScroll: autoScroll !== false
      };
    }

    function buildRoundVM() {
      var round = getCurrentRound();
      return {
        question: round.question,
        options: round.options.map(function (text, i) {
          return {
            text: text,
            selected: state.selectedOption === i,
            disabled: state.disabledOptions.indexOf(i) !== -1
          };
        })
      };
    }

    function buildRevealVM() {
      var g = getCurrentGuest();
      return {
        guestName: g.name + ' — ' + g.role,
        truth: g.truth,
        farewell: '«' + g.farewell + '»'
      };
    }

    function buildDrunkVM() {
      var g = getCurrentGuest();
      var idx = state.lastStoryIndex;
      if (idx < 0 || idx >= global.GameData.STORIES.length) {
        idx = 0;
      }
      return {
        guestName: g.name + ' (' + g.role + ')',
        guestReaction: '«' + g.drunkReaction + '»',
        storyNumber: idx + 1,
        totalStories: global.GameData.STORIES.length,
        storyText: global.GameData.STORIES[idx]
      };
    }

    function buildFinalVM() {
      return {
        text: 'Все 6 гостей раскрыты. Бармен закрывает смену с чистой совестью и полным блокнотом зацепок.'
      };
    }

    function buildHintButtonVM() {
      return {
        disabled: state.hintsUsed >= HINTS_PER_ROUND,
        label: 'Подсказка (' + (HINTS_PER_ROUND - state.hintsUsed) + ')'
      };
    }

    loadState();

    return {
      actions: {
        onHint: onHint,
        onSelectOption: onSelectOption,
        onReveal: onReveal,
        onNextGuest: onNextGuest,
        onRestart: onRestart
      },
      getState: getState,
      buildGuestVM: buildGuestVM,
      buildBeersVM: buildBeersVM,
      buildCluesVM: buildCluesVM,
      buildDialogVM: buildDialogVM,
      buildRoundVM: buildRoundVM,
      buildRevealVM: buildRevealVM,
      buildDrunkVM: buildDrunkVM,
      buildFinalVM: buildFinalVM,
      buildHintButtonVM: buildHintButtonVM
    };
  }

  global.GameModel = {
    createModel: createModel
  };

})(typeof window !== 'undefined' ? window : this);