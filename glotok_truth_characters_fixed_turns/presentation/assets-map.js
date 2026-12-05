(function (global) {
  'use strict';

  global.AssetsMap = {
    backgrounds: {
      'guest_1': [
        'characters/artur-1.webp', 'characters/artur-2.webp',
        'characters/artur-3.webp', 'characters/artur-4.webp'
      ],
      'guest_2': [
        'characters/marta-1.webp', 'characters/marta-2.webp',
        'characters/marta-3.webp', 'characters/marta-4.webp'
      ],
      'guest_3': [
        'characters/viktor-1.webp', 'characters/viktor-2.webp',
        'characters/viktor-3.webp', 'characters/viktor-4.webp'
      ],
      'guest_4': [
        'characters/lev-1.webp', 'characters/lev-2.webp',
        'characters/lev-3.webp', 'characters/lev-4.webp'
      ],
      'guest_5': [
        'characters/alisa-1.webp', 'characters/alisa-2.webp',
        'characters/alisa-3.webp', 'characters/alisa-4.webp'
      ],
      'guest_6': [
        'characters/gleb-1.webp', 'characters/gleb-2.webp',
        'characters/gleb-3.webp', 'characters/gleb-4.webp'
      ]
    },
    beer: {
      'cup': 'beer-cup'
    },
    sounds: {
      'ambient': 'ambient',
      'click': 'click',
      'win': 'win',
      'drunk': 'drunk'
    },
    screens: {
      'bar': 'screen-bar',
      'reveal': 'screen-reveal',
      'drunk': 'screen-drunk',
      'final': 'screen-final'
    }
  };

})(typeof window !== 'undefined' ? window : this);