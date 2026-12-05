(function (global) {
  'use strict';

  function createGame(config) {
    if (!config || typeof config !== 'object') {
      throw new Error('createGame: config object is required');
    }
    if (!config.storage || typeof config.storage.save !== 'function' || typeof config.storage.load !== 'function') {
      throw new Error('createGame: storage with save/load methods is required');
    }
    if (typeof config.rng !== 'function') {
      throw new Error('createGame: rng function is required');
    }

    return global.GameModel.createModel(config.storage, config.rng);
  }

  global.GameCore = {
    createGame: createGame
  };

})(typeof window !== 'undefined' ? window : this);