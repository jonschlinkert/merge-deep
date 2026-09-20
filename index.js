/*!
 * merge-deep <https://github.com/jonschlinkert/merge-deep>
 *
 * Copyright (c) 2014-2015, Jon Schlinkert.
 * Licensed under the MIT License.
 */

'use strict';

var union = require('arr-union');
var clone = require('clone-deep');
var typeOf = require('kind-of');

module.exports = function mergeDeep(orig, objects) {
  if (!isObject(orig) && !Array.isArray(orig)) {
    orig = {};
  }

  var target = clone(orig);
  // clone-deep (and for-in) omit symbol keys; restore enumerable own symbols
  // from the original so they survive the initial clone.
  copySymbols(orig, target);

  var len = arguments.length;
  var idx = 0;

  while (++idx < len) {
    var val = arguments[idx];

    if (isObject(val) || Array.isArray(val)) {
      merge(target, val);
    }
  }
  return target;
};

function merge(target, obj) {
  for (var key in obj) {
    if (!isValidKey(key) || !hasOwn(obj, key)) {
      continue;
    }

    assign(target, obj, key);
  }

  // Also merge enumerable own symbol keys (for-in never visits them).
  mergeSymbols(target, obj);
  return target;
}

function assign(target, obj, key) {
  var oldVal = obj[key];
  var newVal = target[key];

  if (isObject(newVal) && isObject(oldVal)) {
    target[key] = merge(newVal, oldVal);
  } else if (Array.isArray(newVal)) {
    target[key] = union([], newVal, oldVal);
  } else {
    target[key] = clone(oldVal);
  }
}

function mergeSymbols(target, obj) {
  if (typeof Object.getOwnPropertySymbols !== 'function') {
    return;
  }

  var symbols = Object.getOwnPropertySymbols(obj);
  for (var i = 0; i < symbols.length; i++) {
    var sym = symbols[i];
    if (!isEnumerable(obj, sym)) {
      continue;
    }
    assign(target, obj, sym);
  }
}

function copySymbols(src, dest) {
  if (src == null || typeof Object.getOwnPropertySymbols !== 'function') {
    return;
  }

  var symbols = Object.getOwnPropertySymbols(src);
  for (var i = 0; i < symbols.length; i++) {
    var sym = symbols[i];
    if (!isEnumerable(src, sym)) {
      continue;
    }
    dest[sym] = clone(src[sym]);
  }
}

function isEnumerable(obj, key) {
  return Object.prototype.propertyIsEnumerable.call(obj, key);
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isObject(val) {
  return typeOf(val) === 'object' || typeOf(val) === 'function';
}

function isValidKey(key) {
  return key !== '__proto__' && key !== 'constructor' && key !== 'prototype';
}
