(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound2 = self._howls[i]._soundById(ids[j]);
                    if (sound2 && sound2._node) {
                      sound2._node.volume = sound2._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound2 = self._howls[i]._soundById(ids[j]);
                  if (sound2 && sound2._node) {
                    sound2._node.muted = muted ? true : sound2._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound2 = self._howls[i]._soundById(ids[j]);
                    if (sound2 && sound2._node && !sound2._node._unlocked) {
                      sound2._node._unlocked = true;
                      sound2._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound2 = id ? self._soundById(id) : self._inactiveSound();
            if (!sound2) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound2._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound2._sprite = sprite;
              sound2._ended = false;
              var soundId = sound2._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound2._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound2._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound2._seek > 0 ? sound2._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound2._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound2._sprite = sprite;
            sound2._ended = false;
            var setParams = function() {
              sound2._paused = false;
              sound2._seek = seek;
              sound2._start = start;
              sound2._stop = stop;
              sound2._loop = !!(sound2._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound2);
              return;
            }
            var node = sound2._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound2);
                var vol = sound2._muted || self._muted ? 0 : sound2._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound2._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound2._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound2._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound2._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound2._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound2._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound2._volume * Howler3.volume();
                node.playbackRate = sound2._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound2._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound2._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound2._ended = true;
                      sound2._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound2._id);
                  }
                  node.playbackRate = sound2._rate;
                  if (node.paused) {
                    self._emit("playerror", sound2._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound2._loop) {
                    self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
                  } else {
                    self._endTimers[sound2._id] = function() {
                      self._ended(sound2);
                      node.removeEventListener("ended", self._endTimers[sound2._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound2._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound2._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound2._id);
              }
            }
            return sound2._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound2 = self._soundById(ids[i]);
              if (sound2 && !sound2._paused) {
                sound2._seek = self.seek(ids[i]);
                sound2._rateSeek = 0;
                sound2._paused = true;
                self._stopFade(ids[i]);
                if (sound2._node) {
                  if (self._webAudio) {
                    if (!sound2._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound2._node.bufferSource.stop === "undefined") {
                      sound2._node.bufferSource.noteOff(0);
                    } else {
                      sound2._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound2._node);
                  } else if (!isNaN(sound2._node.duration) || sound2._node.duration === Infinity) {
                    sound2._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound2 ? sound2._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound2 = self._soundById(ids[i]);
              if (sound2) {
                sound2._seek = sound2._start || 0;
                sound2._rateSeek = 0;
                sound2._paused = true;
                sound2._ended = true;
                self._stopFade(ids[i]);
                if (sound2._node) {
                  if (self._webAudio) {
                    if (sound2._node.bufferSource) {
                      if (typeof sound2._node.bufferSource.stop === "undefined") {
                        sound2._node.bufferSource.noteOff(0);
                      } else {
                        sound2._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound2._node);
                    }
                  } else if (!isNaN(sound2._node.duration) || sound2._node.duration === Infinity) {
                    sound2._node.currentTime = sound2._start || 0;
                    sound2._node.pause();
                    if (sound2._node.duration === Infinity) {
                      self._clearSound(sound2._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound2._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound2 = self._soundById(ids[i]);
              if (sound2) {
                sound2._muted = muted;
                if (sound2._interval) {
                  self._stopFade(sound2._id);
                }
                if (self._webAudio && sound2._node) {
                  sound2._node.gain.setValueAtTime(muted ? 0 : sound2._volume, Howler3.ctx.currentTime);
                } else if (sound2._node) {
                  sound2._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound2._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound2;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound2 = self._soundById(id[i]);
                if (sound2) {
                  sound2._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound2._node && !sound2._muted) {
                    sound2._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound2._node && !sound2._muted) {
                    sound2._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound2._id);
                }
              }
            } else {
              sound2 = id ? self._soundById(id) : self._sounds[0];
              return sound2 ? sound2._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound2 = self._soundById(ids[i]);
              if (sound2) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound2._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound2._volume = from;
                  sound2._node.gain.setValueAtTime(from, currentTime);
                  sound2._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound2, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound2, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound2._fadeTo = to;
            sound2._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound2._volume = vol;
              } else {
                self.volume(vol, sound2._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound2._interval);
                sound2._interval = null;
                sound2._fadeTo = null;
                self.volume(to, sound2._id);
                self._emit("fade", sound2._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound2 = self._soundById(id);
            if (sound2 && sound2._interval) {
              if (self._webAudio) {
                sound2._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound2._interval);
              sound2._interval = null;
              self.volume(sound2._fadeTo, id);
              sound2._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound2;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound2 = self._soundById(parseInt(args[0], 10));
                return sound2 ? sound2._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound2 = self._soundById(ids[i]);
              if (sound2) {
                sound2._loop = loop;
                if (self._webAudio && sound2._node && sound2._node.bufferSource) {
                  sound2._node.bufferSource.loop = loop;
                  if (loop) {
                    sound2._node.bufferSource.loopStart = sound2._start || 0;
                    sound2._node.bufferSource.loopEnd = sound2._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound2;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound2 = self._soundById(id[i]);
                if (sound2) {
                  if (self.playing(id[i])) {
                    sound2._rateSeek = self.seek(id[i]);
                    sound2._playStart = self._webAudio ? Howler3.ctx.currentTime : sound2._playStart;
                  }
                  sound2._rate = rate;
                  if (self._webAudio && sound2._node && sound2._node.bufferSource) {
                    sound2._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound2._node) {
                    sound2._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound2._sprite][0] + self._sprite[sound2._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound2._rate);
                  if (self._endTimers[id[i]] || !sound2._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound2), timeout);
                  }
                  self._emit("rate", sound2._id);
                }
              }
            } else {
              sound2 = self._soundById(id);
              return sound2 ? sound2._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound2 = self._soundById(id);
            if (sound2) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound2._seek = seek;
                sound2._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound2._node && !isNaN(sound2._node.duration)) {
                  sound2._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound2._playStart : 0;
                  var rateSeek = sound2._rateSeek ? sound2._rateSeek - sound2._seek : 0;
                  return sound2._seek + (rateSeek + realTime * Math.abs(sound2._rate));
                } else {
                  return sound2._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound2 = self._soundById(id);
              return sound2 ? !sound2._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound2 = self._soundById(id);
            if (sound2) {
              duration = self._sprite[sound2._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound2) {
            var self = this;
            var sprite = sound2._sprite;
            if (!self._webAudio && sound2._node && !sound2._node.paused && !sound2._node.ended && sound2._node.currentTime < sound2._stop) {
              setTimeout(self._ended.bind(self, sound2), 100);
              return self;
            }
            var loop = !!(sound2._loop || self._sprite[sprite][2]);
            self._emit("end", sound2._id);
            if (!self._webAudio && loop) {
              self.stop(sound2._id, true).play(sound2._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound2._id);
              sound2._seek = sound2._start || 0;
              sound2._rateSeek = 0;
              sound2._playStart = Howler3.ctx.currentTime;
              var timeout = (sound2._stop - sound2._start) * 1e3 / Math.abs(sound2._rate);
              self._endTimers[sound2._id] = setTimeout(self._ended.bind(self, sound2), timeout);
            }
            if (self._webAudio && !loop) {
              sound2._paused = true;
              sound2._ended = true;
              sound2._seek = sound2._start || 0;
              sound2._rateSeek = 0;
              self._clearTimer(sound2._id);
              self._cleanBuffer(sound2._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound2._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound2 = self._soundById(id);
                if (sound2 && sound2._node) {
                  sound2._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound2) {
            var self = this;
            sound2._node.bufferSource = Howler3.ctx.createBufferSource();
            sound2._node.bufferSource.buffer = cache[self._src];
            if (sound2._panner) {
              sound2._node.bufferSource.connect(sound2._panner);
            } else {
              sound2._node.bufferSource.connect(sound2._node);
            }
            sound2._node.bufferSource.loop = sound2._loop;
            if (sound2._loop) {
              sound2._node.bufferSource.loopStart = sound2._start || 0;
              sound2._node.bufferSource.loopEnd = sound2._stop || 0;
            }
            sound2._node.bufferSource.playbackRate.setValueAtTime(sound2._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              if (typeof pan === "number") {
                sound2._stereo = pan;
                sound2._pos = [pan, 0, 0];
                if (sound2._node) {
                  sound2._pannerAttr.panningModel = "equalpower";
                  if (!sound2._panner || !sound2._panner.pan) {
                    setupPanner(sound2, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound2._panner.positionX !== "undefined") {
                      sound2._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound2._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound2._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound2._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound2._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound2._id);
              } else {
                return sound2._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              if (typeof x === "number") {
                sound2._pos = [x, y, z];
                if (sound2._node) {
                  if (!sound2._panner || sound2._panner.pan) {
                    setupPanner(sound2, "spatial");
                  }
                  if (typeof sound2._panner.positionX !== "undefined") {
                    sound2._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound2._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound2._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound2._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound2._id);
              } else {
                return sound2._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound2 = self._soundById(ids[i]);
            if (sound2) {
              if (typeof x === "number") {
                sound2._orientation = [x, y, z];
                if (sound2._node) {
                  if (!sound2._panner) {
                    if (!sound2._pos) {
                      sound2._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound2, "spatial");
                  }
                  if (typeof sound2._panner.orientationX !== "undefined") {
                    sound2._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound2._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound2._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound2._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound2._id);
              } else {
                return sound2._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound2;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound2 = self._soundById(parseInt(args[0], 10));
              return sound2 ? sound2._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound2 = self._soundById(ids[i]);
            if (sound2) {
              var pa = sound2._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound2._panner;
              if (!panner) {
                if (!sound2._pos) {
                  sound2._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound2, "spatial");
                panner = sound2._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound2, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound2._panner = Howler.ctx.createPanner();
            sound2._panner.coneInnerAngle = sound2._pannerAttr.coneInnerAngle;
            sound2._panner.coneOuterAngle = sound2._pannerAttr.coneOuterAngle;
            sound2._panner.coneOuterGain = sound2._pannerAttr.coneOuterGain;
            sound2._panner.distanceModel = sound2._pannerAttr.distanceModel;
            sound2._panner.maxDistance = sound2._pannerAttr.maxDistance;
            sound2._panner.refDistance = sound2._pannerAttr.refDistance;
            sound2._panner.rolloffFactor = sound2._pannerAttr.rolloffFactor;
            sound2._panner.panningModel = sound2._pannerAttr.panningModel;
            if (typeof sound2._panner.positionX !== "undefined") {
              sound2._panner.positionX.setValueAtTime(sound2._pos[0], Howler.ctx.currentTime);
              sound2._panner.positionY.setValueAtTime(sound2._pos[1], Howler.ctx.currentTime);
              sound2._panner.positionZ.setValueAtTime(sound2._pos[2], Howler.ctx.currentTime);
            } else {
              sound2._panner.setPosition(sound2._pos[0], sound2._pos[1], sound2._pos[2]);
            }
            if (typeof sound2._panner.orientationX !== "undefined") {
              sound2._panner.orientationX.setValueAtTime(sound2._orientation[0], Howler.ctx.currentTime);
              sound2._panner.orientationY.setValueAtTime(sound2._orientation[1], Howler.ctx.currentTime);
              sound2._panner.orientationZ.setValueAtTime(sound2._orientation[2], Howler.ctx.currentTime);
            } else {
              sound2._panner.setOrientation(sound2._orientation[0], sound2._orientation[1], sound2._orientation[2]);
            }
          } else {
            sound2._panner = Howler.ctx.createStereoPanner();
            sound2._panner.pan.setValueAtTime(sound2._stereo, Howler.ctx.currentTime);
          }
          sound2._panner.connect(sound2._node);
          if (!sound2._paused) {
            sound2._parent.pause(sound2._id, true).play(sound2._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var SoundManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    bgmStarted = false;
    init(initialMuted) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_lounge.mp3"],
        loop: true,
        volume: 0.22,
        preload: true
      });
      const map = {
        draw: { path: "assets/audio/card_draw.wav", vol: 0.55 },
        discard: { path: "assets/audio/card_discard.wav", vol: 0.6 },
        select: { path: "assets/audio/card_select.wav", vol: 0.4 },
        shuffle: { path: "assets/audio/card_shuffle.wav", vol: 0.55 },
        meld: { path: "assets/audio/meld_chime.wav", vol: 0.6 },
        win: { path: "assets/audio/win_fanfare.wav", vol: 0.7 },
        invalid: { path: "assets/audio/invalid_buzz.wav", vol: 0.5 },
        click: { path: "assets/audio/ui_click.wav", vol: 0.38 }
      };
      for (const [key, cfg] of Object.entries(map)) {
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.path],
          volume: cfg.vol,
          preload: true
        });
      }
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        const ctx = import_howler.Howler.ctx;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      this.startBgmIfNeeded();
    }
    startBgmIfNeeded() {
      if (!this.unlocked || this.bgmStarted || !this.bgm) return;
      this.bgmStarted = true;
      try {
        this.bgm.play();
      } catch {
      }
    }
    play(key) {
      if (!this.unlocked || this.muted) return;
      const sound2 = this.sfx[key];
      if (!sound2) return;
      try {
        sound2.play();
      } catch {
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
          this.bgmStarted = true;
        } catch {
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var sound = new SoundManager();

  // src/platform.ts
  var STORAGE_KEY = "grand_melds_21_stats_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    matchesPlayed: 0,
    matchesWon: 0,
    roundsWon: 0,
    muted: false,
    preferredPlayers: 4,
    preferredMode: "ai"
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readFallback(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) {
        return JSON.parse(raw);
      }
    } catch {
    }
    return memoryFallback.has(key) ? memoryFallback.get(key) : fallback;
  }
  function writeFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    if (storage) {
      try {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } catch {
        raw = null;
      }
    } else {
      raw = readFallback(STORAGE_KEY, null);
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    const players = obj.preferredPlayers === 2 || obj.preferredPlayers === 3 || obj.preferredPlayers === 4 ? obj.preferredPlayers : DEFAULT_SAVE.preferredPlayers;
    const mode = obj.preferredMode === "ai" || obj.preferredMode === "pass_and_play" ? obj.preferredMode : DEFAULT_SAVE.preferredMode;
    return {
      schemaVersion: 1,
      matchesPlayed: Number.isFinite(obj.matchesPlayed) ? Math.max(0, obj.matchesPlayed) : 0,
      matchesWon: Number.isFinite(obj.matchesWon) ? Math.max(0, obj.matchesWon) : 0,
      roundsWon: Number.isFinite(obj.roundsWon) ? Math.max(0, obj.roundsWon) : 0,
      muted: Boolean(obj.muted),
      preferredPlayers: players,
      preferredMode: mode
    };
  }
  function saveSaveData(data) {
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, data).catch(() => {
      });
    } else {
      writeFallback(STORAGE_KEY, data);
    }
  }
  function registerAutoSave(getData) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [STORAGE_KEY]: getData() }), {
        intervalMs: 15e3
      });
    }
    return () => {
    };
  }

  // src/rummy/rules.ts
  var SUITS = ["S", "H", "C", "D"];
  var SUIT_ORDER = {
    S: 0,
    H: 1,
    C: 2,
    D: 3,
    J: 4
  };
  var SUIT_SYMBOL = {
    S: "\u2660",
    H: "\u2665",
    D: "\u2666",
    C: "\u2663",
    J: "\u2605"
  };
  function rankLabel(rank) {
    switch (rank) {
      case 0:
        return "JKR";
      case 1:
        return "A";
      case 11:
        return "J";
      case 12:
        return "Q";
      case 13:
        return "K";
      default:
        return String(rank);
    }
  }
  function isWildCard(card, wildRank) {
    return card.isPrintedJoker || wildRank !== 0 && card.rank === wildRank;
  }
  function cardPointValue(card, wildRank) {
    if (isWildCard(card, wildRank)) return 0;
    if (card.rank === 1 || card.rank >= 11) return 10;
    return card.rank;
  }
  function createDeck(playerCount) {
    const numDecks = playerCount === 2 ? 2 : 3;
    const cards = [];
    let nextId = 1;
    for (let d = 0; d < numDecks; d++) {
      for (const suit of SUITS) {
        for (let r = 1; r <= 13; r++) {
          cards.push({
            id: nextId++,
            deck: d,
            suit,
            rank: r,
            isPrintedJoker: false
          });
        }
      }
      cards.push({
        id: nextId++,
        deck: d,
        suit: "J",
        rank: 0,
        isPrintedJoker: true
      });
    }
    return cards;
  }
  function shuffleCards(items, rng = Math.random) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
  function sortCardsBySuit(cards) {
    return [...cards].sort((a, b) => {
      if (a.isPrintedJoker !== b.isPrintedJoker) return a.isPrintedJoker ? 1 : -1;
      if (SUIT_ORDER[a.suit] !== SUIT_ORDER[b.suit]) {
        return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
      }
      if (a.rank !== b.rank) return a.rank - b.rank;
      return a.id - b.id;
    });
  }
  function areConsecutive(sortedRanks) {
    for (let i = 1; i < sortedRanks.length; i++) {
      if (sortedRanks[i] !== sortedRanks[i - 1] + 1) return false;
    }
    return true;
  }
  function isPureSequence(cards) {
    if (cards.length < 3 || cards.length > 13) return false;
    for (const c of cards) {
      if (c.isPrintedJoker) return false;
    }
    const suit = cards[0].suit;
    for (let i = 1; i < cards.length; i++) {
      if (cards[i].suit !== suit) return false;
    }
    const ranksLow = cards.map((c) => c.rank).sort((a, b) => a - b);
    if (areConsecutive(ranksLow)) return true;
    if (ranksLow[0] === 1) {
      const ranksHigh = ranksLow.map((r) => r === 1 ? 14 : r).sort((a, b) => a - b);
      if (areConsecutive(ranksHigh)) return true;
    }
    return false;
  }
  function isImpureSequence(cards, wildRank) {
    if (cards.length < 3 || cards.length > 13) return false;
    const naturals = [];
    let wildCount = 0;
    for (const c of cards) {
      if (isWildCard(c, wildRank)) {
        wildCount++;
      } else {
        naturals.push(c);
      }
    }
    if (naturals.length === 0) return true;
    const suit = naturals[0].suit;
    const rankSet = /* @__PURE__ */ new Set();
    for (const c of naturals) {
      if (c.suit !== suit) return false;
      if (rankSet.has(c.rank)) return false;
      rankSet.add(c.rank);
    }
    const lowRanks = [...rankSet].sort((a, b) => a - b);
    const lowSpan = lowRanks[lowRanks.length - 1] - lowRanks[0] + 1;
    if (lowSpan <= cards.length && lowSpan - naturals.length <= wildCount) {
      return true;
    }
    if (rankSet.has(1)) {
      const highRanks = [...rankSet].map((r) => r === 1 ? 14 : r).sort((a, b) => a - b);
      const highSpan = highRanks[highRanks.length - 1] - highRanks[0] + 1;
      if (highSpan <= cards.length && highSpan - naturals.length <= wildCount) {
        return true;
      }
    }
    return false;
  }
  function isSet(cards, wildRank) {
    if (cards.length < 3 || cards.length > 4) return false;
    const naturals = [];
    for (const c of cards) {
      if (!isWildCard(c, wildRank)) {
        naturals.push(c);
      }
    }
    if (naturals.length === 0) return true;
    const targetRank = naturals[0].rank;
    const usedSuits = /* @__PURE__ */ new Set();
    for (const c of naturals) {
      if (c.rank !== targetRank) return false;
      if (usedSuits.has(c.suit)) return false;
      usedSuits.add(c.suit);
    }
    return true;
  }
  function classifyGroup(cards, wildRank) {
    let type = "invalid";
    let label = "Deadwood";
    if (isPureSequence(cards)) {
      type = "pure_seq";
      label = "Pure Seq";
    } else if (isImpureSequence(cards, wildRank)) {
      type = "impure_seq";
      label = "Impure Seq";
    } else if (isSet(cards, wildRank)) {
      type = "set";
      label = "Set";
    }
    const rawPoints = cards.reduce((acc, c) => acc + cardPointValue(c, wildRank), 0);
    const points = type === "invalid" ? rawPoints : 0;
    return {
      cards,
      type,
      points,
      label: type === "invalid" ? `Unmelded (${rawPoints})` : label
    };
  }
  function sliceHandByGroups(hand, groupSizes) {
    const result = [];
    let idx = 0;
    for (const size of groupSizes) {
      if (size <= 0) continue;
      const slice = hand.slice(idx, idx + size);
      if (slice.length > 0) result.push(slice);
      idx += size;
    }
    if (idx < hand.length) {
      result.push(hand.slice(idx));
    }
    return result;
  }
  function normalizeGroupSizes(handLength, groupSizes) {
    const clean = [];
    let sum = 0;
    for (const s of groupSizes) {
      if (s <= 0) continue;
      const take = Math.min(s, handLength - sum);
      if (take > 0) {
        clean.push(take);
        sum += take;
      }
      if (sum >= handLength) break;
    }
    if (sum < handLength) {
      if (clean.length > 0) {
        clean[clean.length - 1] += handLength - sum;
      } else {
        clean.push(handLength);
      }
    }
    return clean;
  }
  function evaluateGroupedHand(hand, groupSizes, wildRank) {
    const slices = sliceHandByGroups(hand, groupSizes);
    const groups = slices.map((cards) => classifyGroup(cards, wildRank));
    let pureSeqCount = 0;
    let impureSeqCount = 0;
    let setCount = 0;
    let invalidCount = 0;
    for (const g of groups) {
      if (g.type === "pure_seq") pureSeqCount++;
      else if (g.type === "impure_seq") impureSeqCount++;
      else if (g.type === "set") setCount++;
      else invalidCount++;
    }
    const totalSeqCount = pureSeqCount + impureSeqCount;
    const hasPure = pureSeqCount >= 1;
    const hasTwoSeq = totalSeqCount >= 2;
    let deadwoodPoints = 0;
    for (const g of groups) {
      const rawPts = g.cards.reduce((s, c) => s + cardPointValue(c, wildRank), 0);
      if (g.type === "pure_seq") {
        continue;
      } else if (g.type === "impure_seq") {
        if (!hasPure) deadwoodPoints += rawPts;
      } else if (g.type === "set") {
        if (!hasPure || !hasTwoSeq) deadwoodPoints += rawPts;
      } else {
        deadwoodPoints += rawPts;
      }
    }
    const cappedPoints = Math.min(80, deadwoodPoints);
    const isValidDeclaration = hand.length === 21 && invalidCount === 0 && hasPure && hasTwoSeq;
    let statusMessage = "";
    if (isValidDeclaration) {
      statusMessage = "Valid 21-Card Hand \u2014 Ready to Declare!";
    } else if (!hasPure) {
      statusMessage = "Need at least 1 Pure Sequence";
    } else if (!hasTwoSeq) {
      statusMessage = "Need 1 more Sequence (Pure or Impure)";
    } else if (invalidCount > 0) {
      statusMessage = `${deadwoodPoints} pts unmelded`;
    } else if (hand.length === 22) {
      statusMessage = "Select 1 card to Discard or Declare";
    } else {
      statusMessage = `${deadwoodPoints} pts`;
    }
    return {
      groups,
      pureSeqCount,
      impureSeqCount,
      setCount,
      deadwoodPoints,
      cappedPoints,
      isValidDeclaration,
      statusMessage
    };
  }
  function autoGroupHand(cards, wildRank) {
    const pool = [...cards];
    const melds = [];
    const removeCards = (toRemove) => {
      const ids = new Set(toRemove.map((c) => c.id));
      for (let i = pool.length - 1; i >= 0; i--) {
        if (ids.has(pool[i].id)) pool.splice(i, 1);
      }
    };
    const extractPureSequences = () => {
      let found = true;
      while (found) {
        found = false;
        for (const suit of SUITS) {
          const suited = pool.filter((c) => !c.isPrintedJoker && c.suit === suit).sort((a, b) => a.rank - b.rank);
          if (suited.length < 3) continue;
          const byRank = /* @__PURE__ */ new Map();
          for (const c of suited) {
            const list = byRank.get(c.rank) ?? [];
            list.push(c);
            byRank.set(c.rank, list);
          }
          if (byRank.has(12) && byRank.has(13) && byRank.has(1) && !(byRank.has(2) && byRank.has(3))) {
            const run = [];
            let r = 12;
            while (r >= 2 && byRank.has(r - 1)) r--;
            for (let k = r; k <= 13; k++) {
              run.push(byRank.get(k)[0]);
            }
            run.push(byRank.get(1)[0]);
            if (run.length >= 6) {
              const first = run.slice(0, 3);
              const rest = run.slice(3);
              melds.push(first, rest);
              removeCards(run);
            } else {
              melds.push(run);
              removeCards(run);
            }
            found = true;
            break;
          }
          let bestRun = [];
          for (let start = 1; start <= 11; start++) {
            if (!byRank.has(start)) continue;
            const run = [];
            let r = start;
            while (r <= 13 && byRank.has(r)) {
              run.push(byRank.get(r)[0]);
              r++;
            }
            if (run.length >= 3 && run.length > bestRun.length) {
              bestRun = run;
            }
          }
          if (bestRun.length >= 3) {
            if (bestRun.length >= 6) {
              const first = bestRun.slice(0, 3);
              const rest = bestRun.slice(3);
              melds.push(first, rest);
            } else {
              melds.push(bestRun);
            }
            removeCards(bestRun);
            found = true;
            break;
          }
        }
      }
    };
    extractPureSequences();
    const getWilds = () => pool.filter((c) => isWildCard(c, wildRank));
    const getNaturals = () => pool.filter((c) => !isWildCard(c, wildRank));
    const extractNaturalSets = () => {
      const byRank = /* @__PURE__ */ new Map();
      for (const c of getNaturals()) {
        const arr = byRank.get(c.rank) ?? [];
        arr.push(c);
        byRank.set(c.rank, arr);
      }
      const ranksDesc = [...byRank.keys()].sort((a, b) => {
        const va = a === 1 ? 14 : a;
        const vb = b === 1 ? 14 : b;
        return vb - va;
      });
      for (const r of ranksDesc) {
        let avail = byRank.get(r) ?? [];
        while (avail.length >= 3) {
          const picked = [];
          const usedSuits = /* @__PURE__ */ new Set();
          for (const c of avail) {
            if (!usedSuits.has(c.suit)) {
              usedSuits.add(c.suit);
              picked.push(c);
            }
          }
          if (picked.length >= 3) {
            melds.push(picked);
            removeCards(picked);
            const pickedIds = new Set(picked.map((c) => c.id));
            avail = avail.filter((c) => !pickedIds.has(c.id));
          } else {
            break;
          }
        }
      }
    };
    const extractImpureSequences = () => {
      let madeOne = true;
      while (madeOne) {
        madeOne = false;
        const wilds = getWilds();
        if (wilds.length === 0) break;
        let bestCandidate = null;
        for (const suit of SUITS) {
          const suited = getNaturals().filter((c) => c.suit === suit).sort((a, b) => a.rank - b.rank);
          if (suited.length < 2) continue;
          const uniqueByRank = [];
          const seen = /* @__PURE__ */ new Set();
          for (const c of suited) {
            if (!seen.has(c.rank)) {
              seen.add(c.rank);
              uniqueByRank.push(c);
            }
          }
          for (let i = 0; i < uniqueByRank.length; i++) {
            for (let j = i + 1; j < uniqueByRank.length; j++) {
              const a = uniqueByRank[i];
              const b = uniqueByRank[j];
              const diff = b.rank - a.rank;
              if (diff === 1 || diff === 2) {
                const cand = [a, b, wilds[0]];
                if (isImpureSequence(cand, wildRank)) {
                  const pts = cardPointValue(a, wildRank) + cardPointValue(b, wildRank);
                  if (!bestCandidate || pts > bestCandidate.score) {
                    bestCandidate = { cards: cand, score: pts };
                  }
                }
              }
            }
          }
          const ace = uniqueByRank.find((c) => c.rank === 1);
          if (ace) {
            const queen = uniqueByRank.find((c) => c.rank === 12);
            const king = uniqueByRank.find((c) => c.rank === 13);
            for (const hi of [king, queen]) {
              if (hi) {
                const cand = [hi, ace, wilds[0]];
                if (isImpureSequence(cand, wildRank)) {
                  const pts = 20;
                  if (!bestCandidate || pts > bestCandidate.score) {
                    bestCandidate = { cards: cand, score: pts };
                  }
                }
              }
            }
          }
        }
        if (bestCandidate) {
          melds.push(bestCandidate.cards);
          removeCards(bestCandidate.cards);
          madeOne = true;
        }
      }
    };
    const extractImpureSets = () => {
      let madeOne = true;
      while (madeOne) {
        madeOne = false;
        const wilds = getWilds();
        if (wilds.length === 0) break;
        const byRank = /* @__PURE__ */ new Map();
        for (const c of getNaturals()) {
          const arr = byRank.get(c.rank) ?? [];
          arr.push(c);
          byRank.set(c.rank, arr);
        }
        let bestPair = null;
        for (const [r, list] of byRank.entries()) {
          const uniqueSuit = [];
          const used = /* @__PURE__ */ new Set();
          for (const c of list) {
            if (!used.has(c.suit)) {
              used.add(c.suit);
              uniqueSuit.push(c);
            }
          }
          if (uniqueSuit.length >= 2) {
            const pts = cardPointValue(uniqueSuit[0], wildRank) * 2;
            if (!bestPair || pts > bestPair.score) {
              bestPair = {
                cards: [uniqueSuit[0], uniqueSuit[1], wilds[0]],
                score: pts + (r === 1 ? 1 : 0)
              };
            }
          }
        }
        if (bestPair) {
          melds.push(bestPair.cards);
          removeCards(bestPair.cards);
          madeOne = true;
        }
      }
    };
    const countSeqs = () => melds.filter(
      (m) => isPureSequence(m) || isImpureSequence(m, wildRank)
    ).length;
    if (countSeqs() < 2) {
      extractImpureSequences();
      extractNaturalSets();
      extractImpureSets();
    } else {
      extractNaturalSets();
      extractImpureSequences();
      extractImpureSets();
    }
    const leftoverWilds = getWilds();
    for (const w of leftoverWilds) {
      let attached = false;
      for (const m of melds) {
        if (!isPureSequence(m) && isImpureSequence(m, wildRank) && m.length < 13) {
          m.push(w);
          removeCards([w]);
          attached = true;
          break;
        }
      }
      if (attached) continue;
      for (const m of melds) {
        if (isSet(m, wildRank) && m.length === 3) {
          m.push(w);
          removeCards([w]);
          attached = true;
          break;
        }
      }
    }
    while (getWilds().length >= 2 && getNaturals().length >= 1) {
      const w = getWilds();
      const nats = getNaturals().sort(
        (a, b) => cardPointValue(b, wildRank) - cardPointValue(a, wildRank)
      );
      const cand = [nats[0], w[0], w[1]];
      melds.push(cand);
      removeCards(cand);
    }
    if (getWilds().length >= 3) {
      const w = getWilds();
      melds.push(w);
      removeCards(w);
    }
    const sortedMelds = melds.map((m) => {
      const hasAce = m.some((c) => !c.isPrintedJoker && c.rank === 1);
      const hasKingOrQueen = m.some(
        (c) => !c.isPrintedJoker && (c.rank === 12 || c.rank === 13)
      );
      const hasTwo = m.some((c) => !c.isPrintedJoker && c.rank === 2);
      if (hasAce && hasKingOrQueen && !hasTwo) {
        return [...m].sort((a, b) => {
          if (a.isPrintedJoker !== b.isPrintedJoker) return a.isPrintedJoker ? 1 : -1;
          const ra = a.rank === 1 ? 14 : a.rank;
          const rb = b.rank === 1 ? 14 : b.rank;
          return ra - rb;
        });
      }
      return sortCardsBySuit(m);
    });
    const typePriority = {
      pure_seq: 0,
      impure_seq: 1,
      set: 2,
      invalid: 3
    };
    sortedMelds.sort(
      (a, b) => typePriority[classifyGroup(a, wildRank).type] - typePriority[classifyGroup(b, wildRank).type]
    );
    const deadwood = sortCardsBySuit(pool);
    const allGroups = deadwood.length > 0 ? [...sortedMelds, deadwood] : sortedMelds;
    const flatHand = allGroups.flat();
    const groupSizes = allGroups.map((g) => g.length);
    const evaluation = evaluateGroupedHand(flatHand, groupSizes, wildRank);
    return { hand: flatHand, groupSizes, evaluation };
  }
  function findBestDeclarationDiscard(cards22, wildRank) {
    if (cards22.length !== 22) return null;
    for (let i = 0; i < cards22.length; i++) {
      const candidateDiscard = cards22[i];
      const remaining = cards22.filter((_, idx) => idx !== i);
      const grouped = autoGroupHand(remaining, wildRank);
      if (grouped.evaluation.isValidDeclaration) {
        return {
          discardCard: candidateDiscard,
          hand: grouped.hand,
          groupSizes: grouped.groupSizes,
          evaluation: grouped.evaluation
        };
      }
    }
    return null;
  }
  function findContiguousMelds(hand, wildRank) {
    const meldedIds = /* @__PURE__ */ new Set();
    const breakAfterIndices = /* @__PURE__ */ new Set();
    const n = hand.length;
    let i = 0;
    while (i < n) {
      let bestEnd = -1;
      const maxLen = Math.min(6, n - i);
      for (let len = maxLen; len >= 3; len--) {
        const slice = hand.slice(i, i + len);
        if (isPureSequence(slice) || isImpureSequence(slice, wildRank) || isSet(slice, wildRank)) {
          bestEnd = i + len - 1;
          break;
        }
      }
      if (bestEnd >= 0) {
        for (let k = i; k <= bestEnd; k++) {
          meldedIds.add(hand[k].id);
        }
        if (i > 0) breakAfterIndices.add(i - 1);
        if (bestEnd < n - 1) breakAfterIndices.add(bestEnd);
        i = bestEnd + 1;
      } else {
        i++;
      }
    }
    return { meldedIds, breakAfterIndices };
  }
  function groupInitialSequencesAndJokers(cards, wildRank) {
    const pool = [...cards];
    const sequenceGroups = [];
    const removeCards = (toRemove) => {
      const ids = new Set(toRemove.map((c) => c.id));
      for (let i = pool.length - 1; i >= 0; i--) {
        if (ids.has(pool[i].id)) pool.splice(i, 1);
      }
    };
    let found = true;
    while (found) {
      found = false;
      for (const suit of SUITS) {
        const suited = pool.filter((c) => !c.isPrintedJoker && c.suit === suit).sort((a, b) => a.rank - b.rank);
        if (suited.length < 3) continue;
        const byRank = /* @__PURE__ */ new Map();
        for (const c of suited) {
          const list = byRank.get(c.rank) ?? [];
          list.push(c);
          byRank.set(c.rank, list);
        }
        if (byRank.has(12) && byRank.has(13) && byRank.has(1) && !(byRank.has(2) && byRank.has(3))) {
          const run = [];
          let r = 12;
          while (r >= 2 && byRank.has(r - 1)) r--;
          for (let k = r; k <= 13; k++) {
            run.push(byRank.get(k)[0]);
          }
          run.push(byRank.get(1)[0]);
          if (run.length >= 6) {
            sequenceGroups.push(run.slice(0, 3), run.slice(3));
          } else {
            sequenceGroups.push(run);
          }
          removeCards(run);
          found = true;
          break;
        }
        let bestRun = [];
        for (let start = 1; start <= 11; start++) {
          if (!byRank.has(start)) continue;
          const run = [];
          let r = start;
          while (r <= 13 && byRank.has(r)) {
            run.push(byRank.get(r)[0]);
            r++;
          }
          if (run.length >= 3 && run.length > bestRun.length) {
            bestRun = run;
          }
        }
        if (bestRun.length >= 3) {
          if (bestRun.length >= 6) {
            sequenceGroups.push(bestRun.slice(0, 3), bestRun.slice(3));
          } else {
            sequenceGroups.push(bestRun);
          }
          removeCards(bestRun);
          found = true;
          break;
        }
      }
    }
    const jokers = sortCardsBySuit(pool.filter((c) => isWildCard(c, wildRank)));
    if (jokers.length > 0) {
      removeCards(jokers);
    }
    const ungrouped = sortCardsBySuit(pool);
    const allGroups = [...sequenceGroups];
    if (jokers.length > 0) {
      allGroups.push(jokers);
    }
    if (ungrouped.length > 0) {
      allGroups.push(ungrouped);
    }
    const flatHand = allGroups.flat();
    const groupSizes = allGroups.map((g) => g.length);
    const hasGroups = sequenceGroups.length > 0 || jokers.length > 0;
    return { hand: flatHand, groupSizes, hasGroups };
  }
  function sortCardsForMeld(cards) {
    const hasAce = cards.some((c) => !c.isPrintedJoker && c.rank === 1);
    const hasKingOrQueen = cards.some(
      (c) => !c.isPrintedJoker && (c.rank === 12 || c.rank === 13)
    );
    const hasTwo = cards.some((c) => !c.isPrintedJoker && c.rank === 2);
    if (hasAce && hasKingOrQueen && !hasTwo) {
      return [...cards].sort((a, b) => {
        if (a.isPrintedJoker !== b.isPrintedJoker) return a.isPrintedJoker ? 1 : -1;
        const ra = a.rank === 1 ? 14 : a.rank;
        const rb = b.rank === 1 ? 14 : b.rank;
        if (ra !== rb) return ra - rb;
        return a.id - b.id;
      });
    }
    return sortCardsBySuit(cards);
  }
  function splitGroupsForMatching(hand, groupSizes, wildRank) {
    const sizes = normalizeGroupSizes(hand.length, groupSizes);
    if (sizes.length > 1) {
      return sliceHandByGroups(hand, sizes);
    }
    if (hand.length === 0) return [];
    const { breakAfterIndices } = findContiguousMelds(hand, wildRank);
    if (breakAfterIndices.size === 0) {
      return [hand.slice()];
    }
    const groups = [];
    let start = 0;
    for (let i = 0; i < hand.length; i++) {
      if (breakAfterIndices.has(i) || i === hand.length - 1) {
        groups.push(hand.slice(start, i + 1));
        start = i + 1;
      }
    }
    return groups;
  }
  function findMatchingGroupForCard(card, groups, sourceGroupIndex, wildRank, hoveredGroupIndex) {
    const cardIsWild = isWildCard(card, wildRank);
    const evaluateTarget = (gi, allowAllWildGroup, allowDowngradePureSeq) => {
      if (gi < 0 || gi >= groups.length || gi === sourceGroupIndex) return null;
      const grp = groups[gi];
      if (grp.length < 2) return null;
      const naturalCount = grp.filter((c) => !isWildCard(c, wildRank)).length;
      if (naturalCount === 0 && !allowAllWildGroup) return null;
      const combined = [...grp, card];
      const cls = classifyGroup(combined, wildRank);
      if (cls.type === "invalid") return null;
      if (!allowDowngradePureSeq && cardIsWild && isPureSequence(grp) && cls.type !== "pure_seq") {
        return null;
      }
      return {
        groupIndex: gi,
        meldType: cls.type,
        label: cls.label
      };
    };
    if (hoveredGroupIndex >= 0 && hoveredGroupIndex !== sourceGroupIndex) {
      const direct = evaluateTarget(hoveredGroupIndex, true, true);
      if (direct) return direct;
    }
    let best = null;
    for (let gi = 0; gi < groups.length; gi++) {
      if (gi === sourceGroupIndex) continue;
      const res = evaluateTarget(gi, false, false);
      if (!res) continue;
      const grp = groups[gi];
      const wasInvalid = classifyGroup(grp, wildRank).type === "invalid";
      if (cardIsWild && !wasInvalid) continue;
      let score = res.meldType === "pure_seq" ? 300 : res.meldType === "impure_seq" ? 200 : 150;
      if (wasInvalid) score += 80;
      if (hoveredGroupIndex >= 0) {
        score -= Math.abs(gi - hoveredGroupIndex) * 2;
      }
      if (!best || score > best.score) {
        best = { result: res, score };
      }
    }
    return best ? best.result : null;
  }
  function insertDrawnCardIntoHand(hand, groupSizes, drawn, wildRank, hasCustomOrder) {
    if (hand.length === 0) {
      return {
        hand: [drawn],
        groupSizes: [1],
        hasCustomOrder,
        placedGroupIndex: 0,
        placedIntoMeldOrJoker: isWildCard(drawn, wildRank)
      };
    }
    const groups = splitGroupsForMatching(hand, groupSizes, wildRank);
    const isAllWildGroup = (grp) => grp.length >= 1 && grp.every((c) => isWildCard(c, wildRank));
    const isTrailingUngrouped = (grp) => !isAllWildGroup(grp) && classifyGroup(grp, wildRank).type === "invalid";
    if (isWildCard(drawn, wildRank)) {
      const jokerIdx = groups.findIndex(isAllWildGroup);
      if (jokerIdx >= 0) {
        groups[jokerIdx] = sortCardsBySuit([...groups[jokerIdx], drawn]);
        return {
          hand: groups.flat(),
          groupSizes: groups.map((g) => g.length),
          hasCustomOrder: true,
          placedGroupIndex: jokerIdx,
          placedIntoMeldOrJoker: true
        };
      }
      const lastGrp = groups[groups.length - 1];
      const insertIdx = groups.length > 0 && isTrailingUngrouped(lastGrp) ? groups.length - 1 : groups.length;
      groups.splice(insertIdx, 0, [drawn]);
      return {
        hand: groups.flat(),
        groupSizes: groups.map((g) => g.length),
        hasCustomOrder: true,
        placedGroupIndex: insertIdx,
        placedIntoMeldOrJoker: true
      };
    }
    const match = findMatchingGroupForCard(drawn, groups, -1, wildRank, -1);
    if (match) {
      groups[match.groupIndex] = sortCardsForMeld([
        ...groups[match.groupIndex],
        drawn
      ]);
      return {
        hand: groups.flat(),
        groupSizes: groups.map((g) => g.length),
        hasCustomOrder: hasCustomOrder || groups.length > 1,
        placedGroupIndex: match.groupIndex,
        placedIntoMeldOrJoker: true
      };
    }
    const lastIdx = groups.length - 1;
    if (groups.length > 0 && isTrailingUngrouped(groups[lastIdx])) {
      groups[lastIdx] = sortCardsBySuit([...groups[lastIdx], drawn]);
      return {
        hand: groups.flat(),
        groupSizes: groups.map((g) => g.length),
        hasCustomOrder: hasCustomOrder || groups.length > 1,
        placedGroupIndex: lastIdx,
        placedIntoMeldOrJoker: false
      };
    }
    groups.push([drawn]);
    return {
      hand: groups.flat(),
      groupSizes: groups.map((g) => g.length),
      hasCustomOrder: true,
      placedGroupIndex: groups.length - 1,
      placedIntoMeldOrJoker: false
    };
  }

  // src/renderer/tableCanvas.ts
  var TableCanvas = class {
    canvas;
    ctx;
    callbacks;
    feltTileImg;
    cardBackImg;
    feltPattern = null;
    feltLoaded = false;
    cardBackLoaded = false;
    width = 390;
    height = 844;
    dpr = 1;
    time = 0;
    cardVisuals = /* @__PURE__ */ new Map();
    flyingCards = [];
    particles = [];
    stockRect = { x: 0, y: 0, w: 72, h: 102 };
    discardRect = { x: 0, y: 0, w: 72, h: 102 };
    handSlots = [];
    handRowBaseYs = [];
    opponentSeats = [];
    seatCenters = [];
    topLineY = 120;
    bottomLineY = 760;
    pointsBadgeBottomY = 510;
    actionBarY = 480;
    // Hover, drag-to-group, & shake feedback
    hoveredCardId = null;
    shakeCardId = null;
    shakeTimer = 0;
    pointerDown = false;
    pressedCardId = null;
    pressedSlotRect = null;
    pointerStartX = 0;
    pointerStartY = 0;
    pointerX = 0;
    pointerY = 0;
    isDragging = false;
    hasDragged = false;
    dropTargetIndex = -1;
    dropTargetRow = -1;
    dropVisualPos = -1;
    dropShowSlotIndicator = false;
    dropHoveredGroupIndex = -1;
    dropSnapGroupIndex = -1;
    dropSnapLabel = "";
    dropSnapIsValidMeld = false;
    dropIndicatorX = 0;
    dropIndicatorY = 0;
    dropIndicatorH = 100;
    snappedCardId = null;
    snappedCardTimer = 0;
    snappedCardIsMeld = false;
    pendingSnapSparkleCardId = null;
    lastState = null;
    resizeHandler;
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D Canvas context unavailable");
      this.ctx = ctx;
      this.callbacks = callbacks;
      this.feltTileImg = new Image();
      this.feltTileImg.onload = () => {
        this.feltLoaded = true;
        this.feltPattern = this.ctx.createPattern(this.feltTileImg, "repeat");
      };
      this.feltTileImg.src = "assets/felt_tile.png";
      this.cardBackImg = new Image();
      this.cardBackImg.onload = () => {
        this.cardBackLoaded = true;
      };
      this.cardBackImg.src = "assets/card_back.png";
      this.resizeHandler = () => this.resize();
      window.addEventListener("resize", this.resizeHandler);
      this.bindPointerEvents();
      this.resize();
    }
    destroy() {
      window.removeEventListener("resize", this.resizeHandler);
    }
    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      this.width = Math.max(320, Math.floor(rect ? rect.width : window.innerWidth));
      this.height = Math.max(300, Math.floor(rect ? rect.height : window.innerHeight));
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    triggerCardShake(cardId) {
      this.shakeCardId = cardId;
      this.shakeTimer = 0.32;
    }
    triggerSnapFeedback(cardId, isValidMeld) {
      this.snappedCardId = cardId;
      this.snappedCardTimer = 1.45;
      this.snappedCardIsMeld = isValidMeld;
      if (isValidMeld) {
        this.pendingSnapSparkleCardId = cardId;
      }
    }
    primeCardVisualFrom(cardId, source) {
      const rect = source === "discard" ? this.discardRect : this.stockRect;
      this.cardVisuals.set(cardId, {
        x: rect.x,
        y: rect.y,
        rot: 0,
        scale: 0.92,
        targetX: rect.x,
        targetY: rect.y,
        targetRot: 0,
        targetScale: 1.04
      });
    }
    getActionBarY() {
      return this.actionBarY;
    }
    getCardSlotRect(cardId) {
      const slot = this.handSlots.find((s) => s.card.id === cardId);
      if (!slot) return null;
      return { x: slot.x, y: slot.y, w: slot.w, h: slot.h };
    }
    spawnFlight(from, to, card) {
      const resolvePt = (loc) => {
        if (loc === "stock") {
          return {
            x: this.stockRect.x + this.stockRect.w / 2,
            y: this.stockRect.y + this.stockRect.h / 2
          };
        }
        if (loc === "discard") {
          return {
            x: this.discardRect.x + this.discardRect.w / 2,
            y: this.discardRect.y + this.discardRect.h / 2
          };
        }
        if (loc === "hand") {
          return { x: this.width * 0.5, y: this.height * 0.82 };
        }
        if ("x" in loc) {
          return loc;
        }
        const seat = this.seatCenters[loc.seatIndex];
        return seat ?? { x: this.width * 0.5, y: 80 };
      };
      const p1 = resolvePt(from);
      const p2 = resolvePt(to);
      this.flyingCards.push({
        card,
        fromX: p1.x,
        fromY: p1.y,
        toX: p2.x,
        toY: p2.y,
        t: 0,
        duration: 0.28,
        w: this.stockRect.w,
        h: this.stockRect.h
      });
    }
    spawnCelebration(x, y, count = 34) {
      const cx = x ?? this.width * 0.5;
      const cy = y ?? this.height * 0.5;
      const colors = ["#f3d27a", "#ffeaad", "#38e89e", "#ffffff", "#e0a943"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 210;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 80,
          y: cy + (Math.random() - 0.5) * 30,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 90,
          size: 3 + Math.random() * 4.5,
          alpha: 1,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.55,
          color: colors[i % colors.length]
        });
      }
    }
    step(dt) {
      this.time += dt;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) this.shakeCardId = null;
      }
      if (this.snappedCardTimer > 0) {
        this.snappedCardTimer = Math.max(0, this.snappedCardTimer - dt);
        if (this.snappedCardTimer === 0) {
          this.snappedCardId = null;
          this.snappedCardIsMeld = false;
        }
      }
      const lerpRate = Math.min(1, dt * 16);
      for (const v of this.cardVisuals.values()) {
        v.x += (v.targetX - v.x) * lerpRate;
        v.y += (v.targetY - v.y) * lerpRate;
        v.rot += (v.targetRot - v.rot) * lerpRate;
        v.scale += (v.targetScale - v.scale) * lerpRate;
      }
      for (let i = this.flyingCards.length - 1; i >= 0; i--) {
        const f = this.flyingCards[i];
        f.t += dt;
        if (f.t >= f.duration) {
          this.flyingCards.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }
    render(state) {
      this.lastState = state;
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.computeLayout(state);
      this.drawFeltBackground(ctx, state.screen === "playing");
      if (state.screen === "title") {
        this.drawTitleShowcase(ctx);
        ctx.restore();
        return;
      }
      this.drawOpponentHands(ctx, state);
      this.drawCenterPiles(ctx, state);
      this.drawHand(ctx, state);
      this.drawFlyingCards(ctx, state.wildRank);
      this.drawParticles(ctx);
      ctx.restore();
    }
    drawFeltBackground(ctx, drawPinstripes) {
      ctx.fillStyle = "#185c36";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.feltLoaded && this.feltPattern) {
        ctx.save();
        ctx.scale(0.45, 0.45);
        ctx.fillStyle = this.feltPattern;
        ctx.fillRect(0, 0, this.width / 0.45 + 1, this.height / 0.45 + 1);
        ctx.restore();
      }
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.44,
        Math.min(this.width, this.height) * 0.1,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.72
      );
      grad.addColorStop(0, "rgba(46, 138, 82, 0.22)");
      grad.addColorStop(0.6, "rgba(14, 66, 36, 0.12)");
      grad.addColorStop(1, "rgba(4, 24, 13, 0.52)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      if (drawPinstripes) {
        ctx.save();
        ctx.strokeStyle = "rgba(210, 220, 152, 0.22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, this.topLineY);
        ctx.lineTo(this.width, this.topLineY);
        ctx.moveTo(0, this.topLineY + 6);
        ctx.lineTo(this.width, this.topLineY + 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, this.bottomLineY);
        ctx.lineTo(this.width, this.bottomLineY);
        ctx.moveTo(0, this.bottomLineY + 6);
        ctx.lineTo(this.width, this.bottomLineY + 6);
        ctx.stroke();
        ctx.restore();
      }
    }
    drawTitleShowcase(ctx) {
      const cx = this.width * 0.5;
      const cy = this.height * 0.54;
      const cardW = Math.min(96, this.width * 0.18);
      const cardH = cardW * 1.4;
      const sampleCards = [
        { id: 1001, deck: 0, suit: "S", rank: 1, isPrintedJoker: false },
        { id: 1002, deck: 0, suit: "S", rank: 13, isPrintedJoker: false },
        { id: 1003, deck: 0, suit: "H", rank: 12, isPrintedJoker: false },
        { id: 1004, deck: 0, suit: "C", rank: 7, isPrintedJoker: false },
        { id: 1005, deck: 0, suit: "J", rank: 0, isPrintedJoker: true }
      ];
      ctx.save();
      ctx.globalAlpha = 0.22;
      sampleCards.forEach((card, i) => {
        const offset = i - 2;
        const bob = Math.sin(this.time * 1.2 + i * 0.9) * 5;
        ctx.save();
        ctx.translate(cx + offset * (cardW * 0.65), cy + Math.abs(offset) * 14 + bob);
        ctx.rotate(offset * 0.13);
        this.drawCardFace(ctx, -cardW / 2, -cardH / 2, cardW, cardH, card, 7, false, false);
        ctx.restore();
      });
      ctx.restore();
    }
    computeThreeRowCounts(totalCards, groupSizes) {
      if (totalCards <= 0) return [0, 0, 0];
      if (totalCards <= 3) return [totalCards, 0, 0];
      if (totalCards <= 6) {
        const c0 = Math.ceil(totalCards / 2);
        return [c0, totalCards - c0, 0];
      }
      const defaultC0 = Math.ceil(totalCards / 3);
      const rem = totalCards - defaultC0;
      const defaultC1 = Math.ceil(rem / 2);
      const defaultC2 = rem - defaultC1;
      if (groupSizes.length <= 1) {
        return [defaultC0, defaultC1, defaultC2];
      }
      const boundaries = /* @__PURE__ */ new Set();
      const smallGroupRanges = [];
      let acc = 0;
      for (let g = 0; g < groupSizes.length; g++) {
        const sz = groupSizes[g];
        const start = acc;
        const end = acc + sz;
        if (sz >= 2 && sz <= 5) {
          smallGroupRanges.push([start, end]);
        }
        acc = end;
        if (acc > 0 && acc < totalCards) {
          boundaries.add(acc);
        }
      }
      const splitsSmallGroup = (idx) => {
        for (const [start, end] of smallGroupRanges) {
          if (idx > start && idx < end) return true;
        }
        return false;
      };
      const ideal = totalCards / 3;
      const minRow = Math.max(3, Math.floor(ideal) - 2);
      const maxRow = Math.min(9, Math.ceil(ideal) + 2);
      let bestCounts = [defaultC0, defaultC1, defaultC2];
      let bestScore = Infinity;
      for (let s1 = minRow; s1 <= Math.min(maxRow, totalCards - 2 * minRow); s1++) {
        const minS2 = Math.max(s1 + minRow, totalCards - maxRow);
        const maxS2 = Math.min(s1 + maxRow, totalCards - minRow);
        for (let s2 = minS2; s2 <= maxS2; s2++) {
          const c0 = s1;
          const c1 = s2 - s1;
          const c2 = totalCards - s2;
          let score = Math.abs(c0 - ideal) + Math.abs(c1 - ideal) + Math.abs(c2 - ideal);
          if (boundaries.has(s1)) score -= 2.2;
          if (boundaries.has(s2)) score -= 2.2;
          if (splitsSmallGroup(s1)) score += 4;
          if (splitsSmallGroup(s2)) score += 4;
          if (c0 > 8) score += 1.5;
          if (c1 > 8) score += 1.5;
          if (c2 > 8) score += 1.5;
          if (score < bestScore) {
            bestScore = score;
            bestCounts = [c0, c1, c2];
          }
        }
      }
      return bestCounts;
    }
    computeLayout(state) {
      const W = this.width;
      const H = this.height;
      const isPortrait = H >= W;
      const viewer = state.players[state.viewingPlayerIndex];
      const totalCards = viewer ? viewer.hand.length : 0;
      const rowCounts = this.computeThreeRowCounts(
        totalCards,
        viewer ? viewer.groupSizes : []
      );
      const activeRowCount = rowCounts.filter((c) => c > 0).length;
      const maxRowCards = Math.max(1, rowCounts[0], rowCounts[1], rowCounts[2]);
      const sidePad = Math.max(10, Math.min(28, W * 0.03));
      const availW = W - sidePad * 2;
      const maxCardH = isPortrait ? Math.min(112, H * 0.128) : Math.min(104, H * 0.145);
      const minCardH = Math.min(80, Math.max(50, Math.round(H * 0.135)));
      let cardH = Math.max(minCardH, Math.round(maxCardH));
      let cardW = Math.round(cardH * 0.72);
      const minExposeRatio = 0.44;
      const maxCardWForRow = availW / (1 + Math.max(0, maxRowCards - 1) * minExposeRatio);
      if (cardW > maxCardWForRow) {
        cardW = Math.max(46, Math.floor(maxCardWForRow));
        cardH = Math.round(cardW / 0.72);
      }
      const rowOverlapY = Math.round(cardH * 0.6);
      const handTotalH = cardH + Math.max(0, activeRowCount - 1) * rowOverlapY;
      const bottomMargin = Math.max(12, Math.round(H * 0.022));
      const row0Y = H - bottomMargin - handTotalH;
      const rowYs = [row0Y, row0Y + rowOverlapY, row0Y + rowOverlapY * 2];
      this.handRowBaseYs = rowYs;
      const selectLift = Math.max(14, Math.round(cardH * 0.19));
      const pointsBadgeH = this.width < 430 ? 20 : 22;
      this.pointsBadgeBottomY = Math.max(88, Math.round(row0Y - selectLift - 23));
      this.actionBarY = Math.max(64, Math.round(this.pointsBadgeBottomY - pointsBadgeH - 6));
      const lastRowIdx = Math.max(0, activeRowCount - 1);
      this.bottomLineY = Math.round(rowYs[lastRowIdx] + cardH * 0.62);
      const topCardH = Math.max(54, Math.min(78, Math.round(H * 0.092)));
      const topOpponentCenterY = Math.max(54, Math.round(H * 0.075)) + topCardH * 0.25;
      this.topLineY = Math.round(topOpponentCenterY + topCardH * 0.54);
      const playTop = this.topLineY + 12;
      const playBottom = Math.max(playTop + 90, this.actionBarY - 52);
      const centerY = Math.round((playTop + playBottom) * 0.5);
      this.opponentSeats = [];
      this.seatCenters = new Array(state.players.length);
      const oppIndices = [];
      for (let i = 0; i < state.players.length; i++) {
        if (i === state.viewingPlayerIndex) {
          this.seatCenters[i] = { x: W * 0.5, y: row0Y + handTotalH * 0.5 };
        } else {
          oppIndices.push(i);
        }
      }
      const sideCardH = Math.max(46, Math.min(64, Math.round(W * 0.135)));
      const leftEdgeX = Math.round(sideCardH * 0.52 + 4);
      const rightEdgeX = Math.round(W - sideCardH * 0.52 - 4);
      const hasSideOpponents = oppIndices.length >= 2;
      if (oppIndices.length === 1) {
        const idx = oppIndices[0];
        this.opponentSeats.push({
          playerIndex: idx,
          position: "top",
          cx: W * 0.5,
          cy: topOpponentCenterY
        });
        this.seatCenters[idx] = { x: W * 0.5, y: topOpponentCenterY };
      } else if (oppIndices.length === 2) {
        const leftIdx = oppIndices[0];
        const rightIdx = oppIndices[1];
        this.opponentSeats.push(
          { playerIndex: leftIdx, position: "left", cx: leftEdgeX, cy: centerY },
          { playerIndex: rightIdx, position: "right", cx: rightEdgeX, cy: centerY }
        );
        this.seatCenters[leftIdx] = { x: leftEdgeX, y: centerY };
        this.seatCenters[rightIdx] = { x: rightEdgeX, y: centerY };
      } else if (oppIndices.length >= 3) {
        const leftIdx = oppIndices[0];
        const topIdx = oppIndices[1];
        const rightIdx = oppIndices[2];
        this.opponentSeats.push(
          { playerIndex: leftIdx, position: "left", cx: leftEdgeX, cy: centerY },
          { playerIndex: topIdx, position: "top", cx: W * 0.5, cy: topOpponentCenterY },
          { playerIndex: rightIdx, position: "right", cx: rightEdgeX, cy: centerY }
        );
        this.seatCenters[leftIdx] = { x: leftEdgeX, y: centerY };
        this.seatCenters[topIdx] = { x: W * 0.5, y: topOpponentCenterY };
        this.seatCenters[rightIdx] = { x: rightEdgeX, y: centerY };
      }
      const sideReserve = hasSideOpponents ? sideCardH + 18 : 20;
      const innerPlayW = Math.max(150, W - sideReserve * 2);
      const maxPileHByHeight = Math.max(
        68,
        Math.min(isPortrait ? 108 : 114, Math.round((playBottom - playTop) * 0.42))
      );
      const maxPileWByWidth = Math.floor((innerPlayW - 20) / 2.85);
      const pileCardW = Math.max(
        50,
        Math.min(Math.round(maxPileHByHeight * 0.72), maxPileWByWidth)
      );
      const pileCardH = Math.round(pileCardW / 0.72);
      const pileGap = Math.max(14, Math.min(40, Math.round(pileCardW * 0.34)));
      const jokerPeekW = Math.round(pileCardW * 0.62);
      const clusterW = jokerPeekW + pileCardW + pileGap + pileCardW;
      const clusterStartX = Math.round((W - clusterW) * 0.5);
      this.stockRect = {
        x: clusterStartX + jokerPeekW,
        y: Math.round(centerY - pileCardH * 0.5),
        w: pileCardW,
        h: pileCardH
      };
      this.discardRect = {
        x: this.stockRect.x + pileCardW + pileGap,
        y: Math.round(centerY - pileCardH * 0.5),
        w: pileCardW,
        h: pileCardH
      };
      this.handSlots = [];
      if (!viewer || totalCards === 0) return;
      const logicalGroups = splitGroupsForMatching(
        viewer.hand,
        viewer.groupSizes,
        state.wildRank
      );
      const handIdxToGroupIdx = new Array(totalCards).fill(0);
      let gAcc = 0;
      for (let gi = 0; gi < logicalGroups.length; gi++) {
        const gLen = logicalGroups[gi].length;
        for (let k = 0; k < gLen && gAcc + k < totalCards; k++) {
          handIdxToGroupIdx[gAcc + k] = gi;
        }
        gAcc += gLen;
      }
      const isGroupedLogicalGroup = (gi) => {
        if (logicalGroups.length <= 1) return false;
        const gCards = logicalGroups[gi];
        if (!gCards || gCards.length === 0) return false;
        if (gCards.every((c) => isWildCard(c, state.wildRank))) return true;
        if (classifyGroup(gCards, state.wildRank).type !== "invalid") return true;
        return gi < logicalGroups.length - 1;
      };
      const [c0, c1, c2] = rowCounts;
      const rawRows = [
        { row: 0, y: rowYs[0], cards: viewer.hand.slice(0, c0), startHandIdx: 0 },
        {
          row: 1,
          y: rowYs[1],
          cards: viewer.hand.slice(c0, c0 + c1),
          startHandIdx: c0
        },
        {
          row: 2,
          y: rowYs[2],
          cards: viewer.hand.slice(c0 + c1, c0 + c1 + c2),
          startHandIdx: c0 + c1
        }
      ];
      const row0HasGrouped = rawRows[0].cards.some(
        (_, i) => isGroupedLogicalGroup(handIdxToGroupIdx[i] ?? 0)
      );
      const preparedRows = rawRows.map(
        ({ row, y, cards, startHandIdx }) => {
          const baseItems = cards.map((card, i) => {
            const handIndex = startHandIdx + i;
            const groupIndex = handIdxToGroupIdx[handIndex] ?? 0;
            return {
              card,
              handIndex,
              groupIndex,
              isGrouped: isGroupedLogicalGroup(groupIndex)
            };
          });
          const hasGrouped = baseItems.some((it) => it.isGrouped);
          const isWrappedGroupRow = row > 0 && row0HasGrouped && hasGrouped;
          const items = isWrappedGroupRow ? [
            ...baseItems.filter((it) => !it.isGrouped),
            ...baseItems.filter((it) => it.isGrouped)
          ] : baseItems;
          if (items.length === 0) {
            return {
              row,
              y,
              items,
              step: 0,
              rowSpan: 0,
              explicitFeltGap: 0,
              subtleGroupGap: 0,
              rightAlign: false
            };
          }
          const maxStep = Math.round(cardW * 0.72);
          let breaksInRow = 0;
          for (let i = 0; i < items.length - 1; i++) {
            if (items[i].groupIndex !== items[i + 1].groupIndex) {
              breaksInRow++;
            }
          }
          let step = 0;
          let rowSpan = cardW;
          let explicitFeltGap = 0;
          let subtleGroupGap = 0;
          if (state.hasExplicitGroups && breaksInRow > 0) {
            explicitFeltGap = Math.max(12, Math.min(22, Math.round(cardW * 0.22)));
            const withinSteps = Math.max(0, items.length - 1 - breaksInRow);
            const minWithinStep = Math.round(cardW * 0.36);
            if (withinSteps > 0) {
              let idealStep = (availW - (breaksInRow + 1) * cardW - breaksInRow * explicitFeltGap) / withinSteps;
              if (idealStep < minWithinStep) {
                explicitFeltGap = Math.max(8, Math.round(cardW * 0.12));
                idealStep = (availW - (breaksInRow + 1) * cardW - breaksInRow * explicitFeltGap) / withinSteps;
              }
              step = Math.max(18, Math.min(maxStep, idealStep));
            }
            rowSpan = (breaksInRow + 1) * cardW + breaksInRow * explicitFeltGap + withinSteps * step;
          } else {
            subtleGroupGap = Math.max(10, Math.min(20, Math.round(cardW * 0.22)));
            const totalGroupGaps = breaksInRow * subtleGroupGap;
            const neededSpread = Math.max(1, items.length - 1);
            const idealStep = items.length > 1 ? (availW - cardW - totalGroupGaps) / neededSpread : 0;
            step = Math.max(18, Math.min(maxStep, idealStep));
            rowSpan = cardW + neededSpread * step + totalGroupGaps;
          }
          return {
            row,
            y,
            items,
            step,
            rowSpan,
            explicitFeltGap,
            subtleGroupGap,
            rightAlign: isWrappedGroupRow
          };
        }
      );
      const maxRowSpan = Math.max(
        cardW,
        ...preparedRows.map((r) => r.rowSpan)
      );
      const handRightX = Math.round((W + maxRowSpan) * 0.5);
      for (const pr of preparedRows) {
        if (pr.items.length === 0) continue;
        let curX = pr.rightAlign ? Math.round(handRightX - pr.rowSpan) : Math.round((W - pr.rowSpan) * 0.5);
        const shouldPartRow = this.isDragging && this.dropShowSlotIndicator && this.dropTargetRow === pr.row && this.dropVisualPos >= 0;
        const visibleCount = shouldPartRow ? pr.items.filter((it) => it.card.id !== this.pressedCardId).length : pr.items.length;
        const partHalf = Math.max(10, Math.min(18, Math.round(cardW * 0.22)));
        let visibleIdx = 0;
        pr.items.forEach((item, i) => {
          const slotX = curX;
          const isSelected = state.selectedCardIds.has(item.card.id);
          const isHovered = !this.isDragging && item.card.id === this.hoveredCardId;
          const lift = isSelected ? selectLift : isHovered ? 7 : 0;
          const slotY = pr.y - lift;
          this.handSlots.push({
            card: item.card,
            handIndex: item.handIndex,
            groupIndex: item.groupIndex,
            row: pr.row,
            x: slotX,
            y: slotY,
            w: cardW,
            h: cardH
          });
          let partOffsetX = 0;
          const isDraggedCard = this.isDragging && item.card.id === this.pressedCardId;
          if (shouldPartRow && !isDraggedCard && visibleCount > 0) {
            if (this.dropVisualPos <= 0) {
              partOffsetX = visibleIdx === 0 ? partHalf * 0.9 : partHalf * 0.55;
            } else if (this.dropVisualPos >= visibleCount) {
              partOffsetX = visibleIdx === visibleCount - 1 ? -partHalf * 0.9 : -partHalf * 0.55;
            } else if (visibleIdx < this.dropVisualPos) {
              partOffsetX = visibleIdx === this.dropVisualPos - 1 ? -partHalf : -partHalf * 0.6;
            } else {
              partOffsetX = visibleIdx === this.dropVisualPos ? partHalf : partHalf * 0.6;
            }
            visibleIdx++;
          }
          const targetVisualX = Math.max(
            4,
            Math.min(W - cardW - 4, slotX + partOffsetX)
          );
          let vis = this.cardVisuals.get(item.card.id);
          if (!vis) {
            vis = {
              x: this.stockRect.x,
              y: this.stockRect.y,
              rot: 0,
              scale: 0.92,
              targetX: targetVisualX,
              targetY: slotY,
              targetRot: 0,
              targetScale: isSelected ? 1.04 : 1
            };
            this.cardVisuals.set(item.card.id, vis);
          } else {
            vis.targetX = targetVisualX;
            vis.targetY = slotY;
            vis.targetRot = 0;
            vis.targetScale = isSelected ? 1.04 : isHovered ? 1.02 : 1;
          }
          if (i < pr.items.length - 1 && item.groupIndex !== pr.items[i + 1].groupIndex) {
            if (state.hasExplicitGroups) {
              curX += cardW + pr.explicitFeltGap;
            } else {
              curX += pr.step + pr.subtleGroupGap;
            }
          } else {
            curX += pr.step;
          }
        });
      }
      if (this.pendingSnapSparkleCardId !== null) {
        const landed = this.handSlots.find(
          (s) => s.card.id === this.pendingSnapSparkleCardId
        );
        if (landed) {
          this.spawnCelebration(
            landed.x + landed.w * 0.5,
            landed.y + landed.h * 0.35,
            14
          );
        }
        this.pendingSnapSparkleCardId = null;
      }
    }
    drawOpponentHands(ctx, state) {
      const W = this.width;
      const H = this.height;
      for (const seat of this.opponentSeats) {
        const player = state.players[seat.playerIndex];
        if (!player) continue;
        const isActive = seat.playerIndex === state.currentPlayerIndex && state.turnPhase !== "round_over";
        if (seat.position === "top") {
          const count = Math.min(15, Math.max(1, player.hand.length));
          const cardH = Math.max(54, Math.min(78, Math.round(H * 0.092)));
          const cardW = Math.round(cardH * 0.72);
          const step = Math.min(11, Math.max(6, (W * 0.42 - cardW) / Math.max(1, count - 1)));
          const span = cardW + (count - 1) * step;
          const startX = seat.cx - span * 0.5;
          ctx.save();
          if (isActive) {
            const pulse = 0.5 + 0.4 * Math.sin(this.time * 5.2);
            ctx.shadowColor = `rgba(246, 211, 114, ${pulse})`;
            ctx.shadowBlur = 18;
          }
          for (let i = 0; i < count; i++) {
            const t = count > 1 ? i / (count - 1) - 0.5 : 0;
            const x = startX + i * step + cardW * 0.5;
            const y = seat.cy + Math.abs(t) * 5;
            const rot = t * 0.14;
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            this.drawCardBack(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, false);
            ctx.restore();
          }
          ctx.restore();
        } else {
          const count = Math.min(14, Math.max(1, player.hand.length));
          const cardH = Math.max(46, Math.min(64, Math.round(W * 0.135)));
          const cardW = Math.round(cardH * 0.72);
          const step = Math.min(9.5, Math.max(5.5, (H * 0.24 - cardW) / Math.max(1, count - 1)));
          const span = cardW + (count - 1) * step;
          const startY = seat.cy - span * 0.5;
          const dir = seat.position === "left" ? 1 : -1;
          ctx.save();
          if (isActive) {
            const pulse = 0.5 + 0.4 * Math.sin(this.time * 5.2);
            ctx.shadowColor = `rgba(246, 211, 114, ${pulse})`;
            ctx.shadowBlur = 18;
          }
          for (let i = 0; i < count; i++) {
            const t = count > 1 ? i / (count - 1) - 0.5 : 0;
            const x = seat.cx;
            const y = startY + i * step + cardW * 0.5;
            const rot = dir * (Math.PI * 0.5 + t * 0.08);
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            this.drawCardBack(ctx, -cardW * 0.5, -cardH * 0.5, cardW, cardH, false);
            ctx.restore();
          }
          ctx.restore();
        }
      }
    }
    drawCenterPiles(ctx, state) {
      const isHumanTurn = state.currentPlayerIndex === state.viewingPlayerIndex && (state.turnPhase === "draw" || state.turnPhase === "meld_discard");
      const canDraw = isHumanTurn && state.turnPhase === "draw";
      if (state.cutJokerCard) {
        ctx.save();
        const jx = this.stockRect.x - this.stockRect.w * 0.22;
        const jy = this.stockRect.y + this.stockRect.h * 0.5;
        ctx.translate(jx, jy);
        ctx.rotate(-Math.PI * 0.5);
        const jw = this.stockRect.w * 0.92;
        const jh = this.stockRect.h * 0.92;
        this.drawCardFace(
          ctx,
          -jw * 0.5,
          -jh * 0.5,
          jw,
          jh,
          state.cutJokerCard,
          state.wildRank,
          true,
          false
        );
        ctx.restore();
      }
      ctx.save();
      if (canDraw) {
        const pulse = 0.5 + 0.4 * Math.sin(this.time * 4.8);
        ctx.shadowColor = `rgba(246, 211, 114, ${pulse})`;
        ctx.shadowBlur = 22;
      }
      const layers = Math.min(4, Math.max(1, Math.ceil(state.stockCount / 22)));
      for (let i = layers - 1; i >= 0; i--) {
        this.drawCardBack(
          ctx,
          this.stockRect.x - i * 1.8,
          this.stockRect.y - i * 1.8,
          this.stockRect.w,
          this.stockRect.h,
          true
        );
      }
      ctx.shadowBlur = 0;
      if (canDraw) {
        const alpha = 0.55 + 0.35 * Math.sin(this.time * 4.8);
        ctx.strokeStyle = `rgba(246, 211, 114, ${alpha})`;
        ctx.lineWidth = 2.4;
        this.roundRectPath(
          ctx,
          this.stockRect.x - 2,
          this.stockRect.y - 2,
          this.stockRect.w + 4,
          this.stockRect.h + 4,
          9
        );
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      const dRect = this.discardRect;
      ctx.strokeStyle = "rgba(215, 225, 170, 0.24)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      this.roundRectPath(ctx, dRect.x, dRect.y, dRect.w, dRect.h, 8);
      ctx.stroke();
      ctx.setLineDash([]);
      const canDiscardByPile = isHumanTurn && state.turnPhase === "meld_discard" && state.selectedCardIds.size === 1;
      if (canDraw && state.discardPile.length > 0 || canDiscardByPile) {
        const pulse = 0.5 + 0.4 * Math.sin(this.time * 4.8 + 1);
        ctx.shadowColor = canDiscardByPile ? `rgba(255, 165, 120, ${pulse})` : `rgba(246, 211, 114, ${pulse})`;
        ctx.shadowBlur = 22;
      }
      if (state.discardPile.length >= 2) {
        const prev = state.discardPile[state.discardPile.length - 2];
        ctx.save();
        ctx.translate(dRect.x + dRect.w * 0.5 - 3, dRect.y + dRect.h * 0.5 + 2);
        ctx.rotate(-0.07);
        this.drawCardFace(
          ctx,
          -dRect.w * 0.5,
          -dRect.h * 0.5,
          dRect.w,
          dRect.h,
          prev,
          state.wildRank,
          false,
          false
        );
        ctx.restore();
      }
      if (state.discardPile.length >= 1) {
        const top = state.discardPile[state.discardPile.length - 1];
        this.drawCardFace(
          ctx,
          dRect.x,
          dRect.y,
          dRect.w,
          dRect.h,
          top,
          state.wildRank,
          false,
          false
        );
      }
      ctx.shadowBlur = 0;
      if (canDraw && state.discardPile.length > 0 || canDiscardByPile) {
        const alpha = 0.55 + 0.35 * Math.sin(this.time * 4.8 + 1);
        ctx.strokeStyle = canDiscardByPile ? `rgba(255, 165, 120, ${alpha})` : `rgba(246, 211, 114, ${alpha})`;
        ctx.lineWidth = 2.4;
        this.roundRectPath(
          ctx,
          dRect.x - 2,
          dRect.y - 2,
          dRect.w + 4,
          dRect.h + 4,
          9
        );
        ctx.stroke();
      }
      ctx.restore();
    }
    drawHand(ctx, state) {
      const isDiscardTurn = state.currentPlayerIndex === state.viewingPlayerIndex && state.turnPhase === "meld_discard";
      if (isDiscardTurn && this.handSlots.length > 0) {
        const pulse = 0.13 + 0.07 * Math.sin(this.time * 4.5);
        const minY = this.handSlots[0].y;
        const glowCy = minY + (this.height - minY) * 0.45;
        const radius = Math.min(this.width * 0.52, (this.height - minY) * 1.15);
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          glowCy,
          16,
          this.width * 0.5,
          glowCy,
          radius
        );
        grad.addColorStop(0, `rgba(248, 215, 115, ${pulse})`);
        grad.addColorStop(1, "rgba(248, 215, 115, 0)");
        ctx.save();
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
        ctx.restore();
      }
      const viewer = state.players[state.viewingPlayerIndex];
      const logicalGroups = viewer ? splitGroupsForMatching(viewer.hand, viewer.groupSizes, state.wildRank) : [];
      const labelsByRow = [
        [],
        [],
        []
      ];
      if (logicalGroups.length > 0) {
        const slotsByGroup = /* @__PURE__ */ new Map();
        for (const slot of this.handSlots) {
          let list = slotsByGroup.get(slot.groupIndex);
          if (!list) {
            list = [];
            slotsByGroup.set(slot.groupIndex, list);
          }
          list.push(slot);
        }
        for (let gi = 0; gi < logicalGroups.length; gi++) {
          const cards = logicalGroups[gi];
          const gSlots = slotsByGroup.get(gi);
          if (!gSlots || gSlots.length === 0) continue;
          const allWild = cards.length >= 1 && cards.every((c) => isWildCard(c, state.wildRank));
          const cls = classifyGroup(cards, state.wildRank);
          let fullLabel = "";
          let shortLabel = "";
          let style = "group";
          if (allWild) {
            style = "jokers";
            fullLabel = cards.length === 1 ? "Joker" : "Jokers";
            shortLabel = fullLabel;
          } else if (cls.type === "pure_seq") {
            style = "pure_seq";
            fullLabel = "Pure Sequence";
            shortLabel = "Pure Seq";
          } else if (cls.type === "impure_seq") {
            style = "impure_seq";
            fullLabel = "Sequence";
            shortLabel = "Seq";
          } else if (cls.type === "set") {
            style = "set";
            fullLabel = cards.length === 3 ? "Triple" : "Set";
            shortLabel = "Set";
          } else {
            if (logicalGroups.length === 1) continue;
            if (gi === logicalGroups.length - 1) {
              style = "ungrouped";
              fullLabel = "Ungrouped";
              shortLabel = "Ungrouped";
            } else {
              style = "group";
              fullLabel = "Group";
              shortLabel = "Group";
            }
          }
          let firstRow = gSlots[0].row;
          for (const s of gSlots) {
            if (s.row < firstRow) firstRow = s.row;
          }
          const rowSlots = gSlots.filter((s) => s.row === firstRow);
          let leftX = rowSlots[0].x;
          let rightX = rowSlots[0].x + rowSlots[0].w;
          let minY = rowSlots[0].y;
          for (const s of rowSlots) {
            if (s.x < leftX) leftX = s.x;
            if (s.x + s.w > rightX) rightX = s.x + s.w;
            if (s.y < minY) minY = s.y;
          }
          labelsByRow[firstRow].push({
            row: firstRow,
            leftX,
            rightX,
            minY,
            fullLabel,
            shortLabel,
            style
          });
        }
      }
      const drawRowGroupLabels = (row) => {
        const items = [...labelsByRow[row]].sort((a, b) => a.leftX - b.leftX);
        if (items.length === 0) return;
        const palette = {
          pure_seq: {
            bg: "rgba(9, 44, 27, 0.9)",
            border: "rgba(66, 232, 158, 0.82)",
            text: "#a9ffd8"
          },
          impure_seq: {
            bg: "rgba(11, 38, 56, 0.9)",
            border: "rgba(104, 202, 255, 0.82)",
            text: "#c2e8ff"
          },
          set: {
            bg: "rgba(42, 22, 62, 0.9)",
            border: "rgba(212, 160, 255, 0.82)",
            text: "#ebd0ff"
          },
          jokers: {
            bg: "rgba(54, 36, 7, 0.92)",
            border: "rgba(244, 202, 96, 0.88)",
            text: "#ffe8a3"
          },
          group: {
            bg: "rgba(10, 34, 22, 0.86)",
            border: "rgba(220, 230, 190, 0.45)",
            text: "#dde9df"
          },
          ungrouped: {
            bg: "rgba(7, 26, 16, 0.78)",
            border: "rgba(195, 214, 200, 0.3)",
            text: "#b6cbbd"
          }
        };
        const fontSize = this.width < 430 ? 9.5 : 10.5;
        const pillH = this.width < 430 ? 15 : 16;
        const rowBaseY = this.handRowBaseYs[row] ?? items[0].minY;
        ctx.save();
        ctx.font = `700 ${fontSize}px "Varela Round", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        let prevRight = -Infinity;
        for (const info of items) {
          const spanW = Math.max(40, info.rightX - info.leftX);
          const fullW = ctx.measureText(info.fullLabel).width;
          const labelText = fullW + 12 <= spanW + 4 ? info.fullLabel : info.shortLabel;
          const textW = ctx.measureText(labelText).width;
          const pillW = Math.max(36, Math.min(spanW + 6, textW + 12));
          let cx = (info.leftX + info.rightX) * 0.5;
          let px = cx - pillW * 0.5;
          if (px < prevRight + 4) {
            px = prevRight + 4;
          }
          if (px + pillW > this.width - 6) {
            px = this.width - 6 - pillW;
          }
          if (px < 6) px = 6;
          prevRight = px + pillW;
          const bottomY = row === 0 ? info.minY - 4 : rowBaseY - 2;
          const py = bottomY - pillH;
          const colors = palette[info.style];
          ctx.fillStyle = colors.bg;
          this.roundRectPath(ctx, px, py, pillW, pillH, pillH * 0.5);
          ctx.fill();
          ctx.strokeStyle = colors.border;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = colors.text;
          ctx.fillText(labelText, px + pillW * 0.5, py + pillH * 0.5 + 0.5);
        }
        ctx.restore();
      };
      this.drawHandPointsBadge(ctx, state);
      let draggedSlot = null;
      for (const row of [0, 1, 2]) {
        drawRowGroupLabels(row);
        for (const slot of this.handSlots) {
          if (slot.row !== row) continue;
          if (this.isDragging && slot.card.id === this.pressedCardId) {
            draggedSlot = slot;
            continue;
          }
          const vis = this.cardVisuals.get(slot.card.id);
          let drawX = vis ? vis.x : slot.x;
          const drawY = vis ? vis.y : slot.y;
          const scale = vis ? vis.scale : 1;
          if (this.shakeCardId === slot.card.id && this.shakeTimer > 0) {
            drawX += Math.sin(this.shakeTimer * 48) * 6;
          }
          const isMelded = state.meldedCardIds.has(slot.card.id);
          const isSelected = state.selectedCardIds.has(slot.card.id);
          const isHovered = !this.isDragging && slot.card.id === this.hoveredCardId;
          const isSnappedPulse = slot.card.id === this.snappedCardId && this.snappedCardTimer > 0;
          ctx.save();
          ctx.translate(drawX + slot.w * 0.5, drawY + slot.h * 0.5);
          ctx.scale(scale, scale);
          if (isSnappedPulse) {
            const pulse = 0.55 + 0.45 * Math.sin(this.time * 12);
            const fade = Math.min(1, this.snappedCardTimer / 0.45);
            ctx.save();
            ctx.strokeStyle = this.snappedCardIsMeld ? `rgba(82, 242, 168, ${pulse * fade})` : `rgba(255, 224, 115, ${pulse * fade})`;
            ctx.lineWidth = 3.5;
            ctx.shadowColor = this.snappedCardIsMeld ? `rgba(82, 242, 168, ${0.85 * fade})` : `rgba(255, 224, 115, ${0.8 * fade})`;
            ctx.shadowBlur = 16;
            this.roundRectPath(
              ctx,
              -slot.w * 0.5 - 3,
              -slot.h * 0.5 - 3,
              slot.w + 6,
              slot.h + 6,
              Math.max(7, Math.round(slot.w * 0.11))
            );
            ctx.stroke();
            ctx.restore();
          }
          this.drawCardFace(
            ctx,
            -slot.w * 0.5,
            -slot.h * 0.5,
            slot.w,
            slot.h,
            slot.card,
            state.wildRank,
            isMelded,
            isHovered,
            isSelected
          );
          ctx.restore();
        }
      }
      if (this.isDragging && draggedSlot) {
        if (this.dropSnapGroupIndex >= 0) {
          this.drawDragSnapHighlight(ctx, draggedSlot.card.id);
        }
        if (this.dropShowSlotIndicator && this.dropTargetIndex >= 0) {
          this.drawDragInsertionIndicator(ctx);
        }
        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.translate(this.pointerX, this.pointerY - 24);
        ctx.rotate(0.035);
        ctx.scale(1.06, 1.06);
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 8;
        this.drawCardFace(
          ctx,
          -draggedSlot.w * 0.5,
          -draggedSlot.h * 0.5,
          draggedSlot.w,
          draggedSlot.h,
          draggedSlot.card,
          state.wildRank,
          true,
          true
        );
        ctx.restore();
      }
    }
    drawHandPointsBadge(ctx, state) {
      if (!state.evaluation || this.handSlots.length === 0) return;
      const pts = state.evaluation.cappedPoints;
      const isZero = pts === 0;
      const label = isZero ? "Points: 0 \u2605" : `Points: ${pts}`;
      const isCompact = this.width < 430;
      const fontSize = isCompact ? 11 : 12;
      const pillH = isCompact ? 20 : 22;
      ctx.save();
      ctx.font = `700 ${fontSize}px "Varela Round", sans-serif`;
      const textW = ctx.measureText(label).width;
      const pillW = Math.round(textW + 20);
      const px = Math.round((this.width - pillW) * 0.5);
      const py = Math.round(this.pointsBadgeBottomY - pillH);
      ctx.fillStyle = isZero ? "rgba(10, 50, 32, 0.92)" : "rgba(7, 29, 18, 0.88)";
      ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      this.roundRectPath(ctx, px, py, pillW, pillH, pillH * 0.5);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = isZero ? "rgba(66, 232, 158, 0.85)" : "rgba(232, 194, 102, 0.52)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = isZero ? "#a9ffd8" : "#fbe29b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, px + pillW * 0.5, py + pillH * 0.5 + 0.5);
      ctx.restore();
    }
    drawDragInsertionIndicator(ctx) {
      const isMeld = this.dropSnapIsValidMeld;
      const pulse = 0.75 + 0.25 * Math.sin(this.time * 10);
      const ix = Math.max(10, Math.min(this.width - 10, this.dropIndicatorX));
      const topY = this.dropIndicatorY - 10;
      const botY = this.dropIndicatorY + this.dropIndicatorH + 6;
      const slotH = Math.max(24, botY - topY);
      ctx.save();
      const bandW = 22;
      const bandGrad = ctx.createLinearGradient(ix - bandW * 0.5, topY, ix + bandW * 0.5, topY);
      if (isMeld) {
        bandGrad.addColorStop(0, "rgba(82, 242, 168, 0)");
        bandGrad.addColorStop(0.5, `rgba(82, 242, 168, ${0.42 * pulse})`);
        bandGrad.addColorStop(1, "rgba(82, 242, 168, 0)");
      } else {
        bandGrad.addColorStop(0, "rgba(255, 216, 107, 0)");
        bandGrad.addColorStop(0.5, `rgba(255, 224, 120, ${0.42 * pulse})`);
        bandGrad.addColorStop(1, "rgba(255, 216, 107, 0)");
      }
      ctx.fillStyle = bandGrad;
      this.roundRectPath(ctx, ix - bandW * 0.5, topY, bandW, slotH, 10);
      ctx.fill();
      ctx.strokeStyle = isMeld ? `rgba(120, 255, 194, ${0.96 * pulse})` : `rgba(255, 236, 145, ${0.96 * pulse})`;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.shadowColor = isMeld ? "rgba(66, 232, 158, 0.95)" : "rgba(255, 216, 107, 0.95)";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(ix, topY + 2);
      ctx.lineTo(ix, botY - 2);
      ctx.stroke();
      const caretHalfW = 7.5;
      const caretH = 8;
      ctx.fillStyle = isMeld ? "#c4ffe4" : "#fff6c8";
      ctx.strokeStyle = isMeld ? "#0a3d24" : "#4a3204";
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ix, topY + 2);
      ctx.lineTo(ix - caretHalfW, topY - caretH);
      ctx.lineTo(ix + caretHalfW, topY - caretH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ix, botY - 2);
      ctx.lineTo(ix - caretHalfW, botY + caretH);
      ctx.lineTo(ix + caretHalfW, botY + caretH);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    drawDragSnapHighlight(ctx, draggedCardId) {
      const targetSlots = this.handSlots.filter(
        (s) => s.groupIndex === this.dropSnapGroupIndex && s.card.id !== draggedCardId
      );
      if (targetSlots.length === 0) return;
      const firstRow = targetSlots[0].row;
      const rowSlots = targetSlots.filter((s) => s.row === firstRow);
      let minX = rowSlots[0].x;
      let maxX = rowSlots[0].x + rowSlots[0].w;
      let minY = rowSlots[0].y;
      let maxY = rowSlots[0].y + rowSlots[0].h;
      for (const s of rowSlots) {
        if (s.x < minX) minX = s.x;
        if (s.x + s.w > maxX) maxX = s.x + s.w;
        if (s.y < minY) minY = s.y;
        if (s.y + s.h > maxY) maxY = s.y + s.h;
      }
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 9);
      const pad = 5;
      const isMeld = this.dropSnapIsValidMeld;
      ctx.save();
      ctx.fillStyle = isMeld ? `rgba(59, 227, 151, ${0.14 * pulse})` : `rgba(255, 216, 107, ${0.12 * pulse})`;
      ctx.strokeStyle = isMeld ? `rgba(82, 242, 168, ${0.88 * pulse})` : `rgba(255, 216, 107, ${0.82 * pulse})`;
      ctx.lineWidth = 3;
      ctx.shadowColor = isMeld ? "rgba(66, 232, 158, 0.85)" : "rgba(255, 216, 107, 0.75)";
      ctx.shadowBlur = 14;
      this.roundRectPath(
        ctx,
        minX - pad,
        minY - pad,
        maxX - minX + pad * 2,
        maxY - minY + pad * 2,
        11
      );
      ctx.fill();
      ctx.stroke();
      if (this.dropSnapLabel) {
        const badgeText = isMeld ? `\u2713 Snap to ${this.dropSnapLabel}` : this.dropSnapLabel;
        ctx.shadowBlur = 6;
        ctx.font = '700 11px "Varela Round", sans-serif';
        const tw = ctx.measureText(badgeText).width;
        const bw = tw + 16;
        const bh = 20;
        const bx = Math.max(
          8,
          Math.min(this.width - 8 - bw, (minX + maxX) * 0.5 - bw * 0.5)
        );
        const by = Math.max(8, minY - pad - bh - 5);
        ctx.fillStyle = isMeld ? "rgba(9, 52, 32, 0.96)" : "rgba(42, 32, 8, 0.95)";
        this.roundRectPath(ctx, bx, by, bw, bh, bh * 0.5);
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.fillStyle = isMeld ? "#a9ffd8" : "#ffe8a3";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(badgeText, bx + bw * 0.5, by + bh * 0.5 + 0.5);
      }
      ctx.restore();
    }
    drawFlyingCards(ctx, wildRank) {
      for (const f of this.flyingCards) {
        const p = Math.min(1, f.t / f.duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const x = f.fromX + (f.toX - f.fromX) * ease;
        const y = f.fromY + (f.toY - f.fromY) * ease - Math.sin(p * Math.PI) * 32;
        ctx.save();
        ctx.translate(x, y);
        ctx.shadowColor = "rgba(0,0,0,0.42)";
        ctx.shadowBlur = 12;
        if (f.card) {
          this.drawCardFace(
            ctx,
            -f.w * 0.5,
            -f.h * 0.5,
            f.w,
            f.h,
            f.card,
            wildRank,
            false,
            false
          );
        } else {
          this.drawCardBack(ctx, -f.w * 0.5, -f.h * 0.5, f.w, f.h, true);
        }
        ctx.restore();
      }
    }
    drawParticles(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    drawCardBack(ctx, x, y, w, h, withShadow) {
      ctx.save();
      if (withShadow) {
        ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
      }
      const radius = Math.max(5, Math.round(w * 0.095));
      this.roundRectPath(ctx, x, y, w, h, radius);
      ctx.fillStyle = "#faf8f2";
      ctx.fill();
      ctx.shadowBlur = 0;
      if (this.cardBackLoaded) {
        ctx.save();
        this.roundRectPath(ctx, x, y, w, h, radius);
        ctx.clip();
        ctx.drawImage(this.cardBackImg, x, y, w, h);
        ctx.restore();
      } else {
        ctx.fillStyle = "#121c3a";
        this.roundRectPath(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(3, radius - 2));
        ctx.fill();
        ctx.strokeStyle = "#c8a354";
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(20, 26, 40, 0.32)";
      ctx.lineWidth = 1;
      this.roundRectPath(ctx, x, y, w, h, radius);
      ctx.stroke();
      ctx.restore();
    }
    drawCardFace(ctx, x, y, w, h, card, wildRank, goldHighlight, hovered, selected = false) {
      const wild = isWildCard(card, wildRank);
      const isRed = card.suit === "H" || card.suit === "D";
      const inkColor = card.isPrintedJoker ? "#9b5a0c" : isRed ? "#c81e2c" : "#181d26";
      const radius = Math.max(6, Math.round(w * 0.095));
      ctx.save();
      ctx.shadowColor = selected ? "rgba(255, 224, 115, 0.78)" : hovered ? "rgba(248, 212, 108, 0.55)" : "rgba(0, 0, 0, 0.34)";
      ctx.shadowBlur = selected ? 16 : hovered ? 10 : 6;
      ctx.shadowOffsetY = selected ? 6 : hovered ? 4 : 2.5;
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      if (selected) {
        grad.addColorStop(0, "#fffff8");
        grad.addColorStop(1, "#fff6d6");
      } else if (wild) {
        grad.addColorStop(0, "#fffef7");
        grad.addColorStop(1, "#fbf0d2");
      } else {
        grad.addColorStop(0, "#fffefb");
        grad.addColorStop(1, "#f6f2e8");
      }
      ctx.fillStyle = grad;
      this.roundRectPath(ctx, x, y, w, h, radius);
      ctx.fill();
      ctx.shadowBlur = 0;
      if (selected) {
        ctx.lineWidth = Math.max(2.8, w * 0.044);
        ctx.strokeStyle = "#ffdf6b";
        ctx.stroke();
      } else if (goldHighlight || hovered) {
        ctx.lineWidth = Math.max(2.2, w * 0.036);
        ctx.strokeStyle = hovered ? "#ffe07d" : "#dfaf37";
        ctx.stroke();
      } else {
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(28, 32, 38, 0.22)";
        ctx.stroke();
      }
      const padX = x + Math.max(4, w * 0.08);
      const padY = y + Math.max(4, h * 0.05);
      const rankFs = Math.max(13, Math.round(w * 0.255));
      const suitFs = Math.max(12, Math.round(w * 0.235));
      ctx.fillStyle = inkColor;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      if (card.isPrintedJoker) {
        ctx.font = `700 ${Math.max(10, Math.round(w * 0.19))}px "Varela Round", sans-serif`;
        ctx.fillText("JKR", padX, padY + 1);
        ctx.font = `${suitFs}px Georgia, serif`;
        ctx.fillText("\u2605", padX + 1, padY + rankFs * 0.94);
      } else {
        const isTen = card.rank === 10;
        const rFs = isTen ? Math.max(11, Math.round(rankFs * 0.84)) : rankFs;
        ctx.font = `700 ${rFs}px "Varela Round", sans-serif`;
        ctx.fillText(rankLabel(card.rank), isTen ? padX - 1 : padX, isTen ? padY + 1 : padY);
        if (card.suit === "C") {
          this.drawClubOutline(
            ctx,
            padX + suitFs * 0.34,
            padY + rankFs * 0.95 + suitFs * 0.42,
            suitFs * 0.37,
            inkColor,
            Math.max(1.15, suitFs * 0.082)
          );
        } else {
          ctx.font = `${suitFs}px Georgia, serif`;
          ctx.fillText(SUIT_SYMBOL[card.suit], padX, padY + rankFs * 0.95);
        }
      }
      if (wild) {
        ctx.fillStyle = "#d49a1e";
        ctx.font = `${Math.max(10, Math.round(w * 0.18))}px Georgia, serif`;
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        ctx.fillText("\u2605", x + w - Math.max(4, w * 0.08), padY);
      }
      const cx = x + w * 0.54;
      const cy = y + h * 0.55;
      if (card.isPrintedJoker) {
        ctx.save();
        ctx.fillStyle = "#c88c1a";
        ctx.beginPath();
        ctx.arc(x + w * 0.5, cy, w * 0.23, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f6d87d";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = "#fff9e6";
        ctx.font = `700 ${Math.round(w * 0.28)}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("\u2605", x + w * 0.5, cy + 1);
        ctx.restore();
      } else if (card.suit === "C") {
        const centerFs = Math.round(w * 0.48);
        this.drawClubOutline(
          ctx,
          cx,
          cy,
          centerFs * 0.38,
          "rgba(24, 29, 38, 0.94)",
          Math.max(1.8, centerFs * 0.072)
        );
      } else {
        ctx.save();
        ctx.fillStyle = isRed ? "rgba(200, 30, 44, 0.92)" : "rgba(24, 29, 38, 0.92)";
        ctx.font = `${Math.round(w * 0.48)}px Georgia, serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(SUIT_SYMBOL[card.suit], cx, cy);
        ctx.restore();
      }
      if (!card.isPrintedJoker) {
        ctx.save();
        ctx.translate(x + w - Math.max(4, w * 0.08), y + h - Math.max(4, h * 0.05));
        ctx.rotate(Math.PI);
        ctx.fillStyle = inkColor;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        const smRank = Math.max(10, Math.round(w * 0.18));
        ctx.font = `700 ${smRank}px "Varela Round", sans-serif`;
        ctx.fillText(rankLabel(card.rank), 0, 0);
        const smSuit = Math.max(9, Math.round(w * 0.16));
        if (card.suit === "C") {
          this.drawClubOutline(
            ctx,
            smSuit * 0.34,
            smRank * 0.95 + smSuit * 0.42,
            smSuit * 0.37,
            inkColor,
            Math.max(1, smSuit * 0.085)
          );
        } else {
          ctx.font = `${smSuit}px Georgia, serif`;
          ctx.fillText(SUIT_SYMBOL[card.suit], 0, smRank * 0.95);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    drawClubOutline(ctx, cx, cy, scale, strokeColor, lineWidth) {
      const r = 0.38 * scale;
      const topY = -0.46 * scale;
      const sideX = 0.42 * scale;
      const sideY = 0.1 * scale;
      const alpha = Math.acos(0.35 / 0.38);
      const dirTL = Math.atan2(0.56, -0.42);
      const dirTR = Math.atan2(0.56, 0.42);
      const dirRT = Math.atan2(-0.56, -0.42);
      const dirLT = Math.atan2(-0.56, 0.42);
      const stemRightAngle = 2.38;
      const stemLeftAngle = Math.PI - stemRightAngle;
      ctx.save();
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.translate(cx, cy);
      ctx.beginPath();
      ctx.arc(0, topY, r, dirTL + alpha, dirTR - alpha, false);
      ctx.arc(sideX, sideY, r, dirRT + alpha, stemRightAngle, false);
      ctx.quadraticCurveTo(0.08 * scale, 0.64 * scale, 0.34 * scale, 0.86 * scale);
      ctx.lineTo(-0.34 * scale, 0.86 * scale);
      ctx.quadraticCurveTo(
        -0.08 * scale,
        0.64 * scale,
        -sideX + r * Math.cos(stemLeftAngle),
        sideY + r * Math.sin(stemLeftAngle)
      );
      ctx.arc(-sideX, sideY, r, stemLeftAngle, dirLT - alpha, false);
      ctx.closePath();
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    }
    roundRectPath(ctx, x, y, w, h, r) {
      const radius = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + radius, y);
      ctx.arcTo(x + w, y, x + w, y + h, radius);
      ctx.arcTo(x + w, y + h, x, y + h, radius);
      ctx.arcTo(x, y + h, x, y, radius);
      ctx.arcTo(x, y, x + w, y, radius);
      ctx.closePath();
    }
    pointInRect(px, py, r) {
      return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    }
    getCanvasPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
    hitTestHand(px, py) {
      for (let i = this.handSlots.length - 1; i >= 0; i--) {
        const s = this.handSlots[i];
        if (px >= s.x && px <= s.x + s.w && py >= s.y && py <= s.y + s.h) {
          return s;
        }
      }
      return null;
    }
    findHoveredGroupAt(px, py, excludeCardId) {
      const pad = 6;
      for (let i = this.handSlots.length - 1; i >= 0; i--) {
        const s = this.handSlots[i];
        if (excludeCardId !== null && s.card.id === excludeCardId) continue;
        if (px >= s.x - pad && px <= s.x + s.w + pad && py >= s.y - pad && py <= s.y + s.h + pad) {
          return s.groupIndex;
        }
      }
      return -1;
    }
    computeDropTarget(px, py) {
      if (this.handSlots.length === 0) {
        return {
          index: 0,
          row: -1,
          visualPos: -1,
          showSlotIndicator: false,
          indicatorX: this.width * 0.5,
          indicatorY: this.height * 0.8,
          indicatorH: 96,
          hoveredGroupIndex: -1,
          snapGroupIndex: -1,
          snapLabel: "",
          snapIsValidMeld: false
        };
      }
      const draggedSlot = this.pressedCardId !== null ? this.handSlots.find((s) => s.card.id === this.pressedCardId) ?? null : null;
      const populatedRows = [];
      for (const r of [0, 1, 2]) {
        const allSlots = this.handSlots.filter((s) => s.row === r);
        if (allSlots.length > 0) {
          const visibleSlots = allSlots.filter(
            (s) => s.card.id !== this.pressedCardId
          );
          populatedRows.push({
            rowIdx: r,
            allSlots,
            visibleSlots,
            baseY: this.handRowBaseYs[r] ?? allSlots[0].y
          });
        }
      }
      let targetRowObj = populatedRows[0];
      for (let i = 1; i < populatedRows.length; i++) {
        if (py >= populatedRows[i].baseY - 4) {
          targetRowObj = populatedRows[i];
        }
      }
      const vSlots = targetRowObj.visibleSlots;
      const rowBaseY = targetRowObj.baseY;
      const cardH = targetRowObj.allSlots[0].h;
      let targetIndex = draggedSlot ? draggedSlot.handIndex : 0;
      let visualPos = 0;
      let indicatorX = draggedSlot ? draggedSlot.x + draggedSlot.w * 0.5 : this.width * 0.5;
      let slotGroupIndex = draggedSlot ? draggedSlot.groupIndex : -1;
      if (vSlots.length > 0) {
        let matched = false;
        for (let i = 0; i < vSlots.length; i++) {
          const s = vSlots[i];
          const next = vSlots[i + 1];
          const sameGroupAsNext = !!next && next.groupIndex === s.groupIndex;
          const splitX = sameGroupAsNext ? s.x + (next.x - s.x) * 0.5 : s.x + s.w * 0.5;
          if (px < splitX) {
            visualPos = i;
            targetIndex = s.handIndex;
            slotGroupIndex = s.groupIndex;
            if (i === 0) {
              indicatorX = s.x - 4;
            } else {
              const prev = vSlots[i - 1];
              if (prev.groupIndex === s.groupIndex) {
                indicatorX = s.x;
              } else {
                indicatorX = Math.max(prev.x + prev.w + 4, s.x - 5);
              }
            }
            matched = true;
            break;
          } else if (next && next.groupIndex !== s.groupIndex) {
            const gapMid = (s.x + s.w + next.x) * 0.5;
            if (px < gapMid) {
              visualPos = i + 1;
              targetIndex = s.handIndex + 1;
              slotGroupIndex = s.groupIndex;
              indicatorX = Math.min(s.x + s.w + 5, gapMid);
              matched = true;
              break;
            }
          }
        }
        if (!matched) {
          const last = vSlots[vSlots.length - 1];
          visualPos = vSlots.length;
          targetIndex = last.handIndex + 1;
          slotGroupIndex = last.groupIndex;
          indicatorX = last.x + last.w + 4;
        }
      }
      const directHoveredGroup = this.findHoveredGroupAt(px, py, this.pressedCardId);
      const nearHand = py >= populatedRows[0].baseY - cardH * 0.7;
      const hoveredGroupIndex = directHoveredGroup >= 0 ? directHoveredGroup : nearHand ? slotGroupIndex : -1;
      let snapGroupIndex = -1;
      let snapLabel = "";
      let snapIsValidMeld = false;
      if (this.lastState && draggedSlot) {
        const viewer = this.lastState.players[this.lastState.viewingPlayerIndex];
        if (viewer) {
          const groups = splitGroupsForMatching(
            viewer.hand,
            viewer.groupSizes,
            this.lastState.wildRank
          );
          const match = findMatchingGroupForCard(
            draggedSlot.card,
            groups,
            draggedSlot.groupIndex,
            this.lastState.wildRank,
            hoveredGroupIndex
          );
          if (match) {
            snapGroupIndex = match.groupIndex;
            snapLabel = match.meldType === "pure_seq" ? "Pure Sequence" : match.meldType === "impure_seq" ? "Sequence" : "Set";
            snapIsValidMeld = true;
          } else if (hoveredGroupIndex >= 0 && hoveredGroupIndex !== draggedSlot.groupIndex && hoveredGroupIndex < groups.length) {
            const destGrp = groups[hoveredGroupIndex];
            const isTrailingUngrouped = hoveredGroupIndex === groups.length - 1 && destGrp.length > 5 && classifyGroup(destGrp, this.lastState.wildRank).type === "invalid";
            if (!isTrailingUngrouped) {
              snapGroupIndex = hoveredGroupIndex;
              snapLabel = "Move to Group";
              snapIsValidMeld = false;
            }
          }
        }
      }
      const showSlotIndicator = !snapIsValidMeld || hoveredGroupIndex === snapGroupIndex;
      return {
        index: targetIndex,
        row: targetRowObj.rowIdx,
        visualPos,
        showSlotIndicator,
        indicatorX,
        indicatorY: rowBaseY,
        indicatorH: cardH,
        hoveredGroupIndex,
        snapGroupIndex,
        snapLabel,
        snapIsValidMeld
      };
    }
    bindPointerEvents() {
      this.canvas.addEventListener("pointerdown", (e) => {
        if (!this.lastState || this.lastState.screen !== "playing") return;
        const pt = this.getCanvasPoint(e);
        this.pointerStartX = pt.x;
        this.pointerStartY = pt.y;
        this.pointerX = pt.x;
        this.pointerY = pt.y;
        this.isDragging = false;
        this.hasDragged = false;
        this.pressedCardId = null;
        this.pressedSlotRect = null;
        this.dropTargetIndex = -1;
        this.dropTargetRow = -1;
        this.dropVisualPos = -1;
        this.dropShowSlotIndicator = false;
        this.dropHoveredGroupIndex = -1;
        this.dropSnapGroupIndex = -1;
        this.dropSnapLabel = "";
        this.dropSnapIsValidMeld = false;
        const hitSlot = this.hitTestHand(pt.x, pt.y);
        if (hitSlot) {
          this.pointerDown = true;
          this.pressedCardId = hitSlot.card.id;
          this.pressedSlotRect = {
            x: hitSlot.x,
            y: hitSlot.y,
            w: hitSlot.w,
            h: hitSlot.h
          };
          this.canvas.setPointerCapture?.(e.pointerId);
          return;
        }
        const stockHitRect = {
          x: this.stockRect.x - this.stockRect.w * 0.55,
          y: this.stockRect.y - 4,
          w: this.stockRect.w * 1.55 + 4,
          h: this.stockRect.h + 8
        };
        if (this.pointInRect(pt.x, pt.y, stockHitRect)) {
          this.callbacks.onClickStock();
          return;
        }
        if (this.pointInRect(pt.x, pt.y, this.discardRect)) {
          this.callbacks.onClickDiscard();
          return;
        }
        this.callbacks.onClickTableEmpty?.();
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.lastState || this.lastState.screen !== "playing") {
          this.hoveredCardId = null;
          this.canvas.style.cursor = "default";
          return;
        }
        const pt = this.getCanvasPoint(e);
        this.pointerX = pt.x;
        this.pointerY = pt.y;
        if (this.pointerDown && this.pressedCardId !== null) {
          const dist = Math.hypot(
            pt.x - this.pointerStartX,
            pt.y - this.pointerStartY
          );
          if (!this.isDragging && dist > 12) {
            this.isDragging = true;
            this.hasDragged = true;
            this.hoveredCardId = null;
            this.canvas.style.cursor = "grabbing";
          }
          if (this.isDragging) {
            const drop = this.computeDropTarget(pt.x, pt.y);
            this.dropTargetIndex = drop.index;
            this.dropTargetRow = drop.row;
            this.dropVisualPos = drop.visualPos;
            this.dropShowSlotIndicator = drop.showSlotIndicator;
            this.dropIndicatorX = drop.indicatorX;
            this.dropIndicatorY = drop.indicatorY;
            this.dropIndicatorH = drop.indicatorH;
            this.dropHoveredGroupIndex = drop.hoveredGroupIndex;
            this.dropSnapGroupIndex = drop.snapGroupIndex;
            this.dropSnapLabel = drop.snapLabel;
            this.dropSnapIsValidMeld = drop.snapIsValidMeld;
          }
          return;
        }
        const isHumanTurn = this.lastState.currentPlayerIndex === this.lastState.viewingPlayerIndex;
        const hitHand = this.hitTestHand(pt.x, pt.y);
        if (hitHand) {
          this.hoveredCardId = hitHand.card.id;
          this.canvas.style.cursor = "pointer";
        } else if (isHumanTurn && this.lastState.turnPhase === "draw") {
          this.hoveredCardId = null;
          const stockHitRect = {
            x: this.stockRect.x - this.stockRect.w * 0.55,
            y: this.stockRect.y - 4,
            w: this.stockRect.w * 1.55 + 4,
            h: this.stockRect.h + 8
          };
          const overPile = this.pointInRect(pt.x, pt.y, stockHitRect) || this.lastState.discardPile.length > 0 && this.pointInRect(pt.x, pt.y, this.discardRect);
          this.canvas.style.cursor = overPile ? "pointer" : "default";
        } else if (isHumanTurn && this.lastState.turnPhase === "meld_discard" && this.lastState.selectedCardIds.size === 1 && this.pointInRect(pt.x, pt.y, this.discardRect)) {
          this.hoveredCardId = null;
          this.canvas.style.cursor = "pointer";
        } else {
          this.hoveredCardId = null;
          this.canvas.style.cursor = "default";
        }
      });
      const resetDragState = () => {
        this.pointerDown = false;
        this.pressedCardId = null;
        this.pressedSlotRect = null;
        this.isDragging = false;
        this.hasDragged = false;
        this.dropTargetIndex = -1;
        this.dropTargetRow = -1;
        this.dropVisualPos = -1;
        this.dropShowSlotIndicator = false;
        this.dropHoveredGroupIndex = -1;
        this.dropSnapGroupIndex = -1;
        this.dropSnapLabel = "";
        this.dropSnapIsValidMeld = false;
        this.canvas.style.cursor = "default";
      };
      this.canvas.addEventListener("pointerup", () => {
        if (!this.pointerDown) return;
        if (this.isDragging && this.pressedCardId !== null && this.dropTargetIndex >= 0) {
          const vis = this.cardVisuals.get(this.pressedCardId);
          const draggedSlot = this.handSlots.find(
            (s) => s.card.id === this.pressedCardId
          );
          if (vis && draggedSlot) {
            vis.x = this.pointerX - draggedSlot.w * 0.5;
            vis.y = this.pointerY - 12 - draggedSlot.h * 0.5;
            vis.scale = 1.07;
          }
          this.callbacks.onReorderCard(
            this.pressedCardId,
            this.dropTargetIndex,
            this.dropHoveredGroupIndex
          );
        } else if (!this.hasDragged && this.pressedCardId !== null && this.pressedSlotRect !== null) {
          this.callbacks.onClickHandCard(this.pressedCardId, this.pressedSlotRect);
        }
        resetDragState();
      });
      this.canvas.addEventListener("pointercancel", () => {
        resetDragState();
      });
      this.canvas.addEventListener("pointerleave", () => {
        if (!this.pointerDown) {
          this.hoveredCardId = null;
          this.canvas.style.cursor = "default";
        }
      });
    }
  };

  // src/rummy/ai.ts
  function decideAiDraw(hand21, topDiscard, wildRank) {
    if (!topDiscard) return { source: "stock" };
    if (isWildCard(topDiscard, wildRank)) {
      return { source: "discard" };
    }
    const before = autoGroupHand(hand21, wildRank).evaluation;
    const hand22 = [...hand21, topDiscard];
    if (findBestDeclarationDiscard(hand22, wildRank)) {
      return { source: "discard" };
    }
    const afterDecision = decideAiDiscard(hand22, wildRank, topDiscard.id);
    const afterEval = autoGroupHand(afterDecision.newHand, wildRank).evaluation;
    if (afterEval.pureSeqCount > before.pureSeqCount) {
      return { source: "discard" };
    }
    if (before.pureSeqCount + before.impureSeqCount < 2 && afterEval.pureSeqCount + afterEval.impureSeqCount > before.pureSeqCount + before.impureSeqCount) {
      return { source: "discard" };
    }
    if (before.deadwoodPoints - afterEval.deadwoodPoints >= 6) {
      return { source: "discard" };
    }
    return { source: "stock" };
  }
  function decideAiDiscard(hand22, wildRank, justPickedCardId) {
    const winning = findBestDeclarationDiscard(hand22, wildRank);
    if (winning) {
      return {
        declare: true,
        discardCard: winning.discardCard,
        newHand: winning.hand,
        newGroupSizes: winning.groupSizes
      };
    }
    const grouped22 = autoGroupHand(hand22, wildRank);
    const deadwoodCards = [];
    for (const g of grouped22.evaluation.groups) {
      if (g.type === "invalid") {
        deadwoodCards.push(...g.cards);
      }
    }
    let candidates = deadwoodCards.filter(
      (c) => !isWildCard(c, wildRank) && c.id !== justPickedCardId
    );
    if (candidates.length === 0) {
      candidates = hand22.filter(
        (c) => !isWildCard(c, wildRank) && c.id !== justPickedCardId
      );
    }
    if (candidates.length === 0) {
      candidates = hand22.filter((c) => c.id !== justPickedCardId);
    }
    if (candidates.length === 0) {
      candidates = [...hand22];
    }
    let bestDiscard = candidates[0];
    let bestScore = -Infinity;
    for (const card of candidates) {
      let score = cardPointValue(card, wildRank) * 2.2;
      for (const other of deadwoodCards) {
        if (other.id === card.id || isWildCard(other, wildRank)) continue;
        if (other.suit === card.suit) {
          const diff = Math.abs(other.rank - card.rank);
          if (diff === 1) score -= 11;
          else if (diff === 2) score -= 6;
          else if (diff === 0) score += 5;
          if (card.rank === 1 && (other.rank === 13 || other.rank === 12) || other.rank === 1 && (card.rank === 13 || card.rank === 12)) {
            score -= 9;
          }
        } else if (other.rank === card.rank) {
          score -= 7;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestDiscard = card;
      }
    }
    const remaining21 = hand22.filter((c) => c.id !== bestDiscard.id);
    const finalGrouped = autoGroupHand(remaining21, wildRank);
    return {
      declare: false,
      discardCard: bestDiscard,
      newHand: finalGrouped.hand,
      newGroupSizes: finalGrouped.groupSizes
    };
  }

  // src/main.ts
  var AI_NAMES = ["Evelyn", "Arthur", "Clara"];
  var AVATAR_COLORS = ["#1d7a53", "#8c2d3b", "#2b5d8c", "#7a4b8c"];
  var GrandMeldsGame = class {
    table;
    save = { ...DEFAULT_SAVE };
    screen = "title";
    playerCount = 4;
    mode = "ai";
    round = 1;
    players = [];
    currentPlayerIndex = 0;
    viewingPlayerIndex = 0;
    turnPhase = "draw";
    stock = [];
    discardPile = [];
    cutJokerCard = null;
    wildRank = 1;
    justPickedDiscardId = null;
    customOrderedPlayers = /* @__PURE__ */ new Set();
    selectedCardIds = /* @__PURE__ */ new Set();
    aiTimer = 0;
    aiStep = "draw";
    paused = false;
    lastRafTime = 0;
    // Cached evaluation, melded card IDs, and group break indices for viewing player
    cachedEval = null;
    cachedMeldedIds = /* @__PURE__ */ new Set();
    cachedBreakAfterIndices = /* @__PURE__ */ new Set();
    // DOM Elements
    hudLayer = document.getElementById("hud-layer");
    handActionBar = document.getElementById("hand-action-bar");
    btnGroupCards = document.getElementById("btn-group-cards");
    btnDiscardCard = document.getElementById("btn-discard-card");
    handActionHint = document.getElementById("hand-action-hint");
    titleOverlay = document.getElementById("title-overlay");
    menuOverlay = document.getElementById("menu-overlay");
    rulesOverlay = document.getElementById("rules-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    menuStatus = document.getElementById("menu-status");
    btnMenuSound = document.getElementById("btn-menu-sound");
    titleStats = document.getElementById("title-stats");
    summaryTitle = document.getElementById("summary-title");
    summarySubtitle = document.getElementById("summary-subtitle");
    summaryBody = document.getElementById("summary-body");
    constructor() {
      const canvas = document.getElementById("table-canvas");
      this.table = new TableCanvas(canvas, {
        onClickStock: () => this.handleHumanDraw("stock"),
        onClickDiscard: () => this.handleClickDiscardPile(),
        onClickHandCard: (cardId) => this.handleToggleSelectCard(cardId),
        onReorderCard: (cardId, targetIndex, hoveredGroupIndex) => this.handleReorderCard(cardId, targetIndex, hoveredGroupIndex),
        onClickTableEmpty: () => this.clearSelection()
      });
      sound.init(false);
      this.bindUI();
      this.bindKeyboard();
      this.registerWindowHandle();
      this.hydrateSave();
      this.lastRafTime = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }
    async hydrateSave() {
      this.save = await loadSaveData();
      this.playerCount = this.save.preferredPlayers;
      this.mode = "ai";
      this.save.preferredMode = "ai";
      sound.setMuted(this.save.muted);
      this.updateSoundButton();
      this.syncSetupButtons();
      this.updateTitleStats();
      registerAutoSave(() => this.save);
    }
    bindUI() {
      const unlockAudio = () => sound.unlock();
      window.addEventListener("pointerdown", unlockAudio, { once: true });
      window.addEventListener("keydown", unlockAudio, { once: true });
      const bindPlayerBtns = (selector) => {
        document.querySelectorAll(selector).forEach((btn) => {
          btn.addEventListener("click", () => {
            sound.unlock();
            sound.play("click");
            const val = Number(btn.dataset.players);
            this.playerCount = val;
            this.save.preferredPlayers = val;
            saveSaveData(this.save);
            this.syncSetupButtons();
          });
        });
      };
      bindPlayerBtns("#seg-players .seg-btn");
      bindPlayerBtns("#menu-seg-players .seg-btn");
      document.getElementById("btn-start").addEventListener("click", () => {
        sound.unlock();
        sound.play("click");
        this.startNewMatch(this.playerCount, "ai");
      });
      this.btnGroupCards.addEventListener("click", (e) => {
        e.stopPropagation();
        sound.unlock();
        this.handleGroupSelected();
      });
      this.btnDiscardCard.addEventListener("click", (e) => {
        e.stopPropagation();
        sound.unlock();
        this.handleDiscardSelected();
      });
      document.getElementById("btn-hamburger").addEventListener("click", () => {
        sound.unlock();
        sound.play("click");
        this.openMenu();
      });
      document.getElementById("btn-top-new-game").addEventListener("click", (e) => {
        e.stopPropagation();
        sound.unlock();
        sound.play("click");
        this.menuOverlay.classList.add("hidden");
        this.rulesOverlay.classList.add("hidden");
        this.summaryOverlay.classList.add("hidden");
        this.startNewMatch(this.playerCount, "ai");
      });
      document.getElementById("btn-menu-resume").addEventListener("click", () => {
        sound.play("click");
        this.menuOverlay.classList.add("hidden");
      });
      document.getElementById("btn-menu-sort").addEventListener("click", () => {
        sound.play("select");
        this.resetViewingHandToSuitSort();
        this.menuOverlay.classList.add("hidden");
      });
      document.getElementById("btn-menu-new").addEventListener("click", () => {
        sound.play("click");
        this.menuOverlay.classList.add("hidden");
        this.startNewMatch(this.playerCount, "ai");
      });
      this.btnMenuSound.addEventListener("click", () => {
        sound.unlock();
        const muted = sound.toggleMute();
        this.save.muted = muted;
        saveSaveData(this.save);
        this.updateSoundButton();
      });
      document.getElementById("btn-menu-rules").addEventListener("click", () => {
        sound.play("click");
        this.menuOverlay.classList.add("hidden");
        this.rulesOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-title-rules").addEventListener("click", () => {
        sound.unlock();
        sound.play("click");
        this.rulesOverlay.classList.remove("hidden");
      });
      document.getElementById("btn-rules-close").addEventListener("click", () => {
        sound.play("click");
        this.rulesOverlay.classList.add("hidden");
      });
      document.getElementById("btn-next-round").addEventListener("click", () => {
        sound.play("click");
        this.summaryOverlay.classList.add("hidden");
        this.round++;
        this.startRound();
      });
      document.getElementById("btn-new-match").addEventListener("click", () => {
        sound.play("click");
        this.summaryOverlay.classList.add("hidden");
        this.startNewMatch(this.playerCount, "ai");
      });
    }
    bindKeyboard() {
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "playing") return;
        if (e.key === "Escape") {
          if (!this.rulesOverlay.classList.contains("hidden")) {
            this.rulesOverlay.classList.add("hidden");
          } else if (!this.menuOverlay.classList.contains("hidden")) {
            this.menuOverlay.classList.add("hidden");
          } else if (this.selectedCardIds.size > 0) {
            this.clearSelection();
          } else {
            this.openMenu();
          }
        } else if (e.key === " ") {
          if (this.menuOverlay.classList.contains("hidden") && this.rulesOverlay.classList.contains("hidden") && this.currentPlayerIndex === this.viewingPlayerIndex && this.turnPhase === "draw") {
            e.preventDefault();
            this.handleHumanDraw("stock");
          }
        }
      });
    }
    openMenu() {
      this.syncSetupButtons();
      this.updateSoundButton();
      const viewer = this.players[this.viewingPlayerIndex];
      const score = viewer ? viewer.cumulativeScore : 0;
      this.menuStatus.innerHTML = `Round <strong>${this.round}</strong> \u2022 Wild: <strong>${rankLabel(this.wildRank)}s \u2605</strong> \u2022 Score: <strong>${score} pts</strong>`;
      this.menuOverlay.classList.remove("hidden");
    }
    syncSetupButtons() {
      document.querySelectorAll("#seg-players .seg-btn, #menu-seg-players .seg-btn").forEach((btn) => {
        const val = Number(btn.dataset.players);
        btn.classList.toggle("active", val === this.playerCount);
      });
    }
    updateSoundButton() {
      this.btnMenuSound.textContent = sound.isMuted() ? "Sound: Off" : "Sound: On";
    }
    updateTitleStats() {
      if (this.save.matchesPlayed > 0) {
        this.titleStats.textContent = `Matches Played: ${this.save.matchesPlayed} \u2022 Rounds Won: ${this.save.roundsWon}`;
      } else {
        this.titleStats.textContent = "Tap Stock or Discard to draw \u2022 Tap cards to Group or Discard";
      }
    }
    startNewMatch(playerCount, _mode = "ai") {
      this.playerCount = playerCount;
      this.mode = "ai";
      this.round = 1;
      this.save.matchesPlayed++;
      saveSaveData(this.save);
      this.players = [];
      for (let i = 0; i < playerCount; i++) {
        const isHuman = i === 0;
        const name = i === 0 ? "You" : AI_NAMES[(i - 1) % AI_NAMES.length];
        this.players.push({
          id: i,
          name,
          isHuman,
          accentColor: AVATAR_COLORS[i % AVATAR_COLORS.length],
          hand: [],
          groupSizes: [],
          cumulativeScore: 0,
          lastRoundPoints: 0,
          lastAction: ""
        });
      }
      this.titleOverlay.classList.add("hidden");
      this.menuOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.screen = "playing";
      this.startRound();
    }
    startRound() {
      const deck = shuffleCards(createDeck(this.playerCount));
      this.stock = deck;
      this.discardPile = [];
      this.justPickedDiscardId = null;
      this.customOrderedPlayers.clear();
      this.selectedCardIds.clear();
      for (const p of this.players) {
        p.hand = sortCardsBySuit(this.stock.splice(0, 21));
        p.groupSizes = [p.hand.length];
        p.lastAction = "";
        p.lastRoundPoints = 0;
      }
      this.cutJokerCard = this.stock.pop() ?? null;
      if (this.cutJokerCard) {
        this.wildRank = this.cutJokerCard.isPrintedJoker ? 1 : this.cutJokerCard.rank;
      } else {
        this.wildRank = 1;
      }
      for (const p of this.players) {
        if (!p.isHuman) continue;
        const initial = groupInitialSequencesAndJokers(p.hand, this.wildRank);
        p.hand = initial.hand;
        p.groupSizes = initial.groupSizes;
        if (initial.hasGroups) {
          this.customOrderedPlayers.add(p.id);
        }
      }
      const firstDiscard = this.stock.pop();
      if (firstDiscard) {
        this.discardPile.push(firstDiscard);
      }
      this.currentPlayerIndex = (this.round - 1) % this.players.length;
      this.viewingPlayerIndex = 0;
      sound.play("shuffle");
      this.beginCurrentPlayerTurn();
    }
    beginCurrentPlayerTurn() {
      const active = this.players[this.currentPlayerIndex];
      this.justPickedDiscardId = null;
      if (active.isHuman) {
        this.viewingPlayerIndex = this.currentPlayerIndex;
        this.turnPhase = "draw";
      } else {
        this.turnPhase = "ai_thinking";
        this.aiStep = "draw";
        this.aiTimer = 0.65;
      }
      this.refreshViewingEvaluation();
      this.updateHandActionBar();
    }
    reshuffleDiscardIntoStockIfNeeded() {
      if (this.stock.length > 0) return true;
      if (this.discardPile.length <= 1) return false;
      const top = this.discardPile.pop();
      this.stock = shuffleCards(this.discardPile);
      this.discardPile = [top];
      sound.play("shuffle");
      return true;
    }
    handleHumanDraw(source) {
      if (this.screen !== "playing") return;
      if (this.currentPlayerIndex !== this.viewingPlayerIndex) return;
      if (this.turnPhase !== "draw") return;
      const player = this.players[this.currentPlayerIndex];
      let drawn;
      if (source === "stock") {
        if (!this.reshuffleDiscardIntoStockIfNeeded()) {
          this.endRoundAsDraw();
          return;
        }
        drawn = this.stock.pop();
        this.justPickedDiscardId = null;
        if (drawn) {
          this.table.spawnFlight("stock", "hand", null);
        }
      } else {
        if (this.discardPile.length === 0) return;
        drawn = this.discardPile.pop();
        this.justPickedDiscardId = drawn ? drawn.id : null;
        if (drawn) {
          this.table.spawnFlight("discard", "hand", drawn);
        }
      }
      if (!drawn) return;
      this.table.primeCardVisualFrom(drawn.id, source);
      const placement = insertDrawnCardIntoHand(
        player.hand,
        player.groupSizes,
        drawn,
        this.wildRank,
        this.customOrderedPlayers.has(player.id)
      );
      player.hand = placement.hand;
      player.groupSizes = placement.groupSizes;
      if (placement.hasCustomOrder) {
        this.customOrderedPlayers.add(player.id);
      }
      this.selectedCardIds.clear();
      this.selectedCardIds.add(drawn.id);
      this.turnPhase = "meld_discard";
      sound.play("draw");
      if (placement.placedIntoMeldOrJoker) {
        sound.play("meld");
      }
      this.refreshViewingEvaluation();
      this.updateHandActionBar();
      this.table.triggerSnapFeedback(drawn.id, placement.placedIntoMeldOrJoker);
    }
    handleClickDiscardPile() {
      if (this.screen !== "playing") return;
      if (this.currentPlayerIndex !== this.viewingPlayerIndex) return;
      if (this.turnPhase === "draw") {
        this.handleHumanDraw("discard");
      } else if (this.turnPhase === "meld_discard" && this.selectedCardIds.size === 1) {
        this.handleDiscardSelected();
      }
    }
    handleToggleSelectCard(cardId) {
      if (this.screen !== "playing") return;
      if (this.turnPhase === "pass_curtain" || this.turnPhase === "round_over") return;
      const viewer = this.players[this.viewingPlayerIndex];
      if (!viewer) return;
      if (!viewer.hand.some((c) => c.id === cardId)) return;
      if (this.selectedCardIds.has(cardId)) {
        this.selectedCardIds.delete(cardId);
      } else {
        this.selectedCardIds.add(cardId);
      }
      sound.play("select");
      this.updateHandActionBar();
      this.updateWindowState();
    }
    clearSelection() {
      if (this.selectedCardIds.size === 0) return;
      this.selectedCardIds.clear();
      this.updateHandActionBar();
      this.updateWindowState();
    }
    sortCardsForGroup(cards) {
      const hasAce = cards.some((c) => !c.isPrintedJoker && c.rank === 1);
      const hasKingOrQueen = cards.some(
        (c) => !c.isPrintedJoker && (c.rank === 12 || c.rank === 13)
      );
      const hasTwo = cards.some((c) => !c.isPrintedJoker && c.rank === 2);
      if (hasAce && hasKingOrQueen && !hasTwo) {
        return [...cards].sort((a, b) => {
          if (a.isPrintedJoker !== b.isPrintedJoker) return a.isPrintedJoker ? 1 : -1;
          const ra = a.rank === 1 ? 14 : a.rank;
          const rb = b.rank === 1 ? 14 : b.rank;
          if (ra !== rb) return ra - rb;
          return a.id - b.id;
        });
      }
      return sortCardsBySuit(cards);
    }
    handleGroupSelected() {
      if (this.screen !== "playing") return;
      if (this.turnPhase === "pass_curtain" || this.turnPhase === "round_over") return;
      const viewer = this.players[this.viewingPlayerIndex];
      if (!viewer || this.selectedCardIds.size < 2) return;
      const existingSizes = normalizeGroupSizes(viewer.hand.length, viewer.groupSizes);
      const existingGroups = sliceHandByGroups(viewer.hand, existingSizes);
      const picked = [];
      const remainingGroups = [];
      for (const grp of existingGroups) {
        const kept = [];
        for (const c of grp) {
          if (this.selectedCardIds.has(c.id)) {
            picked.push(c);
          } else {
            kept.push(c);
          }
        }
        if (kept.length > 0) {
          remainingGroups.push(kept);
        }
      }
      if (picked.length < 2) return;
      const newGroup = this.sortCardsForGroup(picked);
      const nextGroups = [...remainingGroups];
      if (nextGroups.length === 0) {
        nextGroups.push(newGroup);
      } else if (nextGroups.length === 1 || nextGroups[nextGroups.length - 1].length >= 4) {
        nextGroups.splice(nextGroups.length - 1, 0, newGroup);
      } else {
        nextGroups.push(newGroup);
      }
      viewer.hand = nextGroups.flat();
      viewer.groupSizes = nextGroups.map((g) => g.length);
      this.customOrderedPlayers.add(viewer.id);
      this.selectedCardIds.clear();
      const groupClassification = classifyGroup(newGroup, this.wildRank);
      this.refreshViewingEvaluation();
      this.updateHandActionBar();
      if (groupClassification.type !== "invalid") {
        sound.play("meld");
      } else {
        sound.play("select");
      }
    }
    handleDiscardSelected() {
      if (this.screen !== "playing") return;
      if (this.currentPlayerIndex !== this.viewingPlayerIndex) return;
      if (this.turnPhase !== "meld_discard") return;
      if (this.selectedCardIds.size !== 1) return;
      const [cardId] = Array.from(this.selectedCardIds);
      const player = this.players[this.currentPlayerIndex];
      const idx = player.hand.findIndex((c) => c.id === cardId);
      if (idx < 0) return;
      if (this.justPickedDiscardId !== null && player.hand[idx].id === this.justPickedDiscardId && player.hand.length > 1) {
        sound.play("invalid");
        this.table.triggerCardShake(cardId);
        return;
      }
      const slotRect = this.table.getCardSlotRect(cardId);
      const [discarded] = player.hand.splice(idx, 1);
      if (this.customOrderedPlayers.has(player.id)) {
        const sizes = normalizeGroupSizes(player.hand.length + 1, player.groupSizes);
        let acc = 0;
        for (let g = 0; g < sizes.length; g++) {
          if (idx < acc + sizes[g]) {
            sizes[g] -= 1;
            break;
          }
          acc += sizes[g];
        }
        const cleaned = sizes.filter((s) => s > 0);
        player.groupSizes = cleaned.length > 0 ? cleaned : [player.hand.length];
      } else {
        player.hand = sortCardsBySuit(player.hand);
        player.groupSizes = [player.hand.length];
      }
      this.selectedCardIds.clear();
      this.updateHandActionBar();
      this.discardPile.push(discarded);
      this.table.spawnFlight(
        slotRect ? { x: slotRect.x + slotRect.w * 0.5, y: slotRect.y + slotRect.h * 0.5 } : "hand",
        "discard",
        discarded
      );
      sound.play("discard");
      const autoCheck = autoGroupHand(player.hand, this.wildRank);
      if (autoCheck.evaluation.isValidDeclaration) {
        this.finishRoundWithWinner(this.currentPlayerIndex);
        return;
      }
      this.advanceToNextPlayer();
    }
    handleReorderCard(cardId, targetIndex, hoveredGroupIndex = -1) {
      if (this.screen !== "playing") return;
      const viewer = this.players[this.viewingPlayerIndex];
      if (!viewer) return;
      const fromIdx = viewer.hand.findIndex((c) => c.id === cardId);
      if (fromIdx < 0) return;
      const movedCard = viewer.hand[fromIdx];
      const groups = splitGroupsForMatching(
        viewer.hand,
        viewer.groupSizes,
        this.wildRank
      );
      let sourceGroupIndex = 0;
      let groupAcc = 0;
      for (let g = 0; g < groups.length; g++) {
        if (fromIdx < groupAcc + groups[g].length) {
          sourceGroupIndex = g;
          break;
        }
        groupAcc += groups[g].length;
      }
      const match = findMatchingGroupForCard(
        movedCard,
        groups,
        sourceGroupIndex,
        this.wildRank,
        hoveredGroupIndex
      );
      if (match) {
        const srcGroup = groups[sourceGroupIndex];
        const localIdx = srcGroup.findIndex((c) => c.id === cardId);
        if (localIdx >= 0) srcGroup.splice(localIdx, 1);
        groups[match.groupIndex] = sortCardsForMeld([
          ...groups[match.groupIndex],
          movedCard
        ]);
        const nonEmpty = groups.filter((g) => g.length > 0);
        viewer.hand = nonEmpty.flat();
        viewer.groupSizes = nonEmpty.map((g) => g.length);
        this.customOrderedPlayers.add(viewer.id);
        this.selectedCardIds.clear();
        this.selectedCardIds.add(cardId);
        this.refreshViewingEvaluation();
        this.updateHandActionBar();
        this.table.triggerSnapFeedback(cardId, true);
        sound.play("meld");
        return;
      }
      if (hoveredGroupIndex >= 0 && hoveredGroupIndex !== sourceGroupIndex && hoveredGroupIndex < groups.length) {
        let destGroupStartIdx = 0;
        for (let g = 0; g < hoveredGroupIndex; g++) {
          destGroupStartIdx += groups[g].length;
        }
        const srcGroup = groups[sourceGroupIndex];
        const localIdx = srcGroup.findIndex((c) => c.id === cardId);
        if (localIdx >= 0) srcGroup.splice(localIdx, 1);
        const destGroup = groups[hoveredGroupIndex];
        const localInsertIdx = Math.max(
          0,
          Math.min(destGroup.length, targetIndex - destGroupStartIdx)
        );
        destGroup.splice(localInsertIdx, 0, movedCard);
        const nonEmpty = groups.filter((g) => g.length > 0);
        viewer.hand = nonEmpty.flat();
        viewer.groupSizes = nonEmpty.map((g) => g.length);
        this.customOrderedPlayers.add(viewer.id);
        this.selectedCardIds.clear();
        this.selectedCardIds.add(cardId);
        const prevMeldedCount2 = this.cachedMeldedIds.size;
        this.refreshViewingEvaluation();
        this.updateHandActionBar();
        const formedMeld = this.cachedMeldedIds.size > prevMeldedCount2;
        this.table.triggerSnapFeedback(cardId, formedMeld);
        sound.play(formedMeld ? "meld" : "select");
        return;
      }
      const oldLen = viewer.hand.length;
      const sizes = normalizeGroupSizes(oldLen, viewer.groupSizes);
      let acc = 0;
      for (let g = 0; g < sizes.length; g++) {
        if (fromIdx < acc + sizes[g]) {
          sizes[g] -= 1;
          break;
        }
        acc += sizes[g];
      }
      const cleanSizes = sizes.filter((s) => s > 0);
      const [moved] = viewer.hand.splice(fromIdx, 1);
      const adjusted = targetIndex > fromIdx ? targetIndex - 1 : targetIndex;
      const clamped = Math.max(0, Math.min(viewer.hand.length, adjusted));
      viewer.hand.splice(clamped, 0, moved);
      if (cleanSizes.length === 0) {
        viewer.groupSizes = [viewer.hand.length];
      } else {
        let targetAcc = 0;
        let placed = false;
        for (let g = 0; g < cleanSizes.length; g++) {
          if (clamped <= targetAcc + cleanSizes[g]) {
            cleanSizes[g] += 1;
            placed = true;
            break;
          }
          targetAcc += cleanSizes[g];
        }
        if (!placed) {
          cleanSizes[cleanSizes.length - 1] += 1;
        }
        viewer.groupSizes = cleanSizes;
      }
      this.customOrderedPlayers.add(viewer.id);
      this.selectedCardIds.clear();
      this.selectedCardIds.add(cardId);
      const prevMeldedCount = this.cachedMeldedIds.size;
      this.refreshViewingEvaluation();
      this.updateHandActionBar();
      if (this.cachedMeldedIds.size > prevMeldedCount) {
        this.table.triggerSnapFeedback(cardId, true);
        sound.play("meld");
      } else {
        this.table.triggerSnapFeedback(cardId, false);
        sound.play("select");
      }
    }
    resetViewingHandToSuitSort() {
      const viewer = this.players[this.viewingPlayerIndex];
      if (!viewer) return;
      this.customOrderedPlayers.delete(viewer.id);
      this.selectedCardIds.clear();
      viewer.hand = sortCardsBySuit(viewer.hand);
      viewer.groupSizes = [viewer.hand.length];
      this.refreshViewingEvaluation();
      this.updateHandActionBar();
    }
    updateHandActionBar() {
      const count = this.selectedCardIds.size;
      const isPlaying = this.screen === "playing" && this.turnPhase !== "pass_curtain" && this.turnPhase !== "round_over";
      if (!isPlaying || count === 0) {
        this.handActionBar.classList.add("hidden");
        this.btnGroupCards.classList.add("hidden");
        this.btnDiscardCard.classList.add("hidden");
        this.handActionHint.classList.add("hidden");
        return;
      }
      const canDiscard = this.currentPlayerIndex === this.viewingPlayerIndex && this.turnPhase === "meld_discard" && count === 1;
      const canGroup = count >= 2;
      this.btnGroupCards.classList.toggle("hidden", !canGroup);
      if (canGroup) {
        this.btnGroupCards.textContent = `Group (${count})`;
      }
      this.btnDiscardCard.classList.toggle("hidden", !canDiscard);
      this.handActionHint.classList.toggle("hidden", canGroup || canDiscard);
      this.handActionBar.style.top = `${this.table.getActionBarY()}px`;
      this.handActionBar.classList.remove("hidden");
    }
    advanceToNextPlayer() {
      this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
      this.beginCurrentPlayerTurn();
    }
    stepAi(dt) {
      if (this.turnPhase !== "ai_thinking") return;
      this.aiTimer -= dt;
      if (this.aiTimer > 0) return;
      const ai = this.players[this.currentPlayerIndex];
      if (!ai || ai.isHuman) return;
      if (this.aiStep === "draw") {
        const topDiscard = this.discardPile.length > 0 ? this.discardPile[this.discardPile.length - 1] : null;
        const decision = decideAiDraw(ai.hand, topDiscard, this.wildRank);
        if (decision.source === "discard" && topDiscard) {
          const picked = this.discardPile.pop();
          ai.hand.push(picked);
          this.justPickedDiscardId = picked.id;
          this.table.spawnFlight(
            "discard",
            { seatIndex: this.currentPlayerIndex },
            picked
          );
        } else {
          if (!this.reshuffleDiscardIntoStockIfNeeded()) {
            this.endRoundAsDraw();
            return;
          }
          const drawn = this.stock.pop();
          ai.hand.push(drawn);
          this.justPickedDiscardId = null;
          this.table.spawnFlight(
            "stock",
            { seatIndex: this.currentPlayerIndex },
            null
          );
        }
        sound.play("draw");
        this.aiStep = "discard";
        this.aiTimer = 0.6;
        this.updateWindowState();
      } else {
        const decision = decideAiDiscard(
          ai.hand,
          this.wildRank,
          this.justPickedDiscardId ?? void 0
        );
        ai.hand = decision.newHand;
        ai.groupSizes = decision.newGroupSizes;
        this.discardPile.push(decision.discardCard);
        this.table.spawnFlight(
          { seatIndex: this.currentPlayerIndex },
          "discard",
          decision.discardCard
        );
        if (decision.declare) {
          this.finishRoundWithWinner(this.currentPlayerIndex);
        } else {
          sound.play("discard");
          this.advanceToNextPlayer();
        }
      }
    }
    finishRoundWithWinner(winnerIdx) {
      this.turnPhase = "round_over";
      this.selectedCardIds.clear();
      this.updateHandActionBar();
      sound.play("win");
      this.table.spawnCelebration(void 0, void 0, 46);
      const winner = this.players[winnerIdx];
      if (winner.isHuman && this.mode === "ai") {
        this.save.roundsWon++;
        saveSaveData(this.save);
      }
      const entries = this.players.map((p, idx) => {
        const isWinner = idx === winnerIdx;
        const grouped = autoGroupHand(p.hand, this.wildRank);
        p.lastEvaluation = grouped.evaluation;
        const pts = isWinner ? 0 : grouped.evaluation.cappedPoints;
        p.lastRoundPoints = pts;
        p.cumulativeScore += pts;
        return {
          playerId: p.id,
          name: p.name,
          isWinner,
          roundPoints: pts,
          cumulativeScore: p.cumulativeScore,
          evaluation: grouped.evaluation
        };
      });
      const winTitle = winner.name === "You" ? `Round ${this.round} \u2014 You Win!` : `Round ${this.round} \u2014 ${winner.name} Wins!`;
      this.renderRoundSummary(
        winTitle,
        `Wild Rank: ${rankLabel(this.wildRank)}s \u2022 Lowest cumulative score leads the match.`,
        entries
      );
      this.refreshViewingEvaluation();
    }
    endRoundAsDraw() {
      this.turnPhase = "round_over";
      this.selectedCardIds.clear();
      this.updateHandActionBar();
      const entries = this.players.map((p) => {
        const grouped = autoGroupHand(p.hand, this.wildRank);
        p.lastEvaluation = grouped.evaluation;
        const pts = grouped.evaluation.cappedPoints;
        p.lastRoundPoints = pts;
        p.cumulativeScore += pts;
        return {
          playerId: p.id,
          name: p.name,
          isWinner: false,
          roundPoints: pts,
          cumulativeScore: p.cumulativeScore,
          evaluation: grouped.evaluation
        };
      });
      this.renderRoundSummary(
        `Round ${this.round} \u2014 Stock Exhausted`,
        "All players score their remaining unmelded deadwood (capped at 80).",
        entries
      );
      this.refreshViewingEvaluation();
    }
    createMiniCardElement(card) {
      const el = document.createElement("span");
      const wild = isWildCard(card, this.wildRank);
      const isRed = card.suit === "H" || card.suit === "D";
      let cls = "mini-card";
      if (card.isPrintedJoker) {
        cls += " joker";
      } else {
        if (isRed) cls += " red";
        if (wild) cls += " wild";
      }
      el.className = cls;
      if (card.isPrintedJoker) {
        el.textContent = "\u2605JKR";
      } else {
        if (card.suit === "C") {
          el.appendChild(document.createTextNode(rankLabel(card.rank)));
          const svgNS = "http://www.w3.org/2000/svg";
          const svg = document.createElementNS(svgNS, "svg");
          svg.setAttribute("viewBox", "-1 -1 2 2");
          svg.setAttribute("class", "mini-card-club-svg");
          svg.setAttribute("aria-hidden", "true");
          const path = document.createElementNS(svgNS, "path");
          path.setAttribute(
            "d",
            "M -0.328 -0.269 A 0.38 0.38 0 1 1 0.328 -0.269 A 0.38 0.38 0 1 1 0.145 0.362 Q 0.08 0.64 0.34 0.86 L -0.34 0.86 Q -0.08 0.64 -0.145 0.362 A 0.38 0.38 0 1 1 -0.328 -0.269 Z"
          );
          svg.appendChild(path);
          el.appendChild(svg);
        } else {
          el.textContent = `${rankLabel(card.rank)}${SUIT_SYMBOL[card.suit]}`;
        }
        if (wild) {
          const star = document.createElement("span");
          star.className = "mini-card-wild-star";
          star.textContent = "\u2605";
          el.appendChild(star);
        }
      }
      return el;
    }
    renderRoundSummary(title, subtitle, entries) {
      this.summaryTitle.textContent = title;
      this.summarySubtitle.textContent = subtitle;
      this.summaryBody.innerHTML = "";
      for (const entry of entries) {
        const card = document.createElement("div");
        card.className = `summary-player${entry.isWinner ? " winner" : ""}`;
        const top = document.createElement("div");
        top.className = "summary-row-top";
        const nameSpan = document.createElement("span");
        nameSpan.className = "summary-name";
        nameSpan.textContent = `${entry.isWinner ? "\u{1F3C6} " : ""}${entry.name}`;
        const scoresSpan = document.createElement("span");
        scoresSpan.className = "summary-scores";
        const cappedNote = !entry.isWinner && entry.evaluation.deadwoodPoints > 80 ? ` (capped from ${entry.evaluation.deadwoodPoints})` : "";
        scoresSpan.innerHTML = `Round: <strong>+${entry.roundPoints} pts</strong>${cappedNote} &nbsp;|&nbsp; Total: <strong>${entry.cumulativeScore} pts</strong>`;
        top.appendChild(nameSpan);
        top.appendChild(scoresSpan);
        card.appendChild(top);
        const sections = document.createElement("div");
        sections.className = "summary-sections";
        const groupedMelds = entry.evaluation.groups.filter(
          (g) => g.type !== "invalid"
        );
        const ungroupedCards = entry.evaluation.groups.filter((g) => g.type === "invalid").flatMap((g) => g.cards);
        const hasPure = entry.evaluation.pureSeqCount >= 1;
        const hasTwoSeq = entry.evaluation.pureSeqCount + entry.evaluation.impureSeqCount >= 2;
        const groupedSec = document.createElement("div");
        groupedSec.className = "summary-section";
        const groupedHeader = document.createElement("div");
        groupedHeader.className = "summary-section-header grouped";
        const groupedTitle = document.createElement("span");
        groupedTitle.textContent = "Grouped";
        const groupedMeta = document.createElement("span");
        groupedMeta.className = "summary-section-meta";
        const groupedCardCount = groupedMelds.reduce(
          (acc, g) => acc + g.cards.length,
          0
        );
        groupedMeta.textContent = groupedMelds.length > 0 ? `${groupedMelds.length} ${groupedMelds.length === 1 ? "meld" : "melds"} \u2022 ${groupedCardCount} cards` : "No valid melds";
        groupedHeader.appendChild(groupedTitle);
        groupedHeader.appendChild(groupedMeta);
        groupedSec.appendChild(groupedHeader);
        if (groupedMelds.length > 0) {
          const meldsRow = document.createElement("div");
          meldsRow.className = "summary-melds-row";
          for (const g of groupedMelds) {
            const box = document.createElement("div");
            box.className = `result-meld-box ${g.type}`;
            const lbl = document.createElement("div");
            lbl.className = "result-meld-label";
            const lblText = document.createElement("span");
            lblText.textContent = g.label;
            lbl.appendChild(lblText);
            const meldCounted = !entry.isWinner && (g.type === "impure_seq" && !hasPure || g.type === "set" && (!hasPure || !hasTwoSeq));
            if (meldCounted) {
              const rawPts = g.cards.reduce(
                (sum, c) => sum + cardPointValue(c, this.wildRank),
                0
              );
              const badge = document.createElement("span");
              badge.className = "result-meld-counted";
              badge.textContent = `+${rawPts} pts`;
              lbl.appendChild(badge);
            }
            const cardRow = document.createElement("div");
            cardRow.className = "mini-card-row";
            for (const c of g.cards) {
              cardRow.appendChild(this.createMiniCardElement(c));
            }
            box.appendChild(lbl);
            box.appendChild(cardRow);
            meldsRow.appendChild(box);
          }
          groupedSec.appendChild(meldsRow);
        } else {
          const emptyNote = document.createElement("div");
          emptyNote.className = "summary-empty-note";
          emptyNote.textContent = "None";
          groupedSec.appendChild(emptyNote);
        }
        sections.appendChild(groupedSec);
        const ungroupedSec = document.createElement("div");
        ungroupedSec.className = "summary-section";
        const ungroupedHeader = document.createElement("div");
        ungroupedHeader.className = "summary-section-header ungrouped";
        const ungroupedTitle = document.createElement("span");
        ungroupedTitle.textContent = "Ungrouped";
        const ungroupedMeta = document.createElement("span");
        ungroupedMeta.className = "summary-section-meta";
        const ungroupedPts = ungroupedCards.reduce(
          (sum, c) => sum + cardPointValue(c, this.wildRank),
          0
        );
        ungroupedMeta.textContent = ungroupedCards.length > 0 ? `${ungroupedCards.length} ${ungroupedCards.length === 1 ? "card" : "cards"} \u2022 ${ungroupedPts} pts` : "0 cards \u2022 0 pts";
        ungroupedHeader.appendChild(ungroupedTitle);
        ungroupedHeader.appendChild(ungroupedMeta);
        ungroupedSec.appendChild(ungroupedHeader);
        if (ungroupedCards.length > 0) {
          const box = document.createElement("div");
          box.className = "result-meld-box ungrouped-box";
          const cardRow = document.createElement("div");
          cardRow.className = "mini-card-row";
          for (const c of ungroupedCards) {
            cardRow.appendChild(this.createMiniCardElement(c));
          }
          box.appendChild(cardRow);
          ungroupedSec.appendChild(box);
        } else {
          const emptyNote = document.createElement("div");
          emptyNote.className = "summary-empty-note clean";
          emptyNote.textContent = "None \u2014 All 21 cards grouped!";
          ungroupedSec.appendChild(emptyNote);
        }
        sections.appendChild(ungroupedSec);
        card.appendChild(sections);
        this.summaryBody.appendChild(card);
      }
      this.summaryOverlay.classList.remove("hidden");
    }
    refreshViewingEvaluation() {
      const viewer = this.players[this.viewingPlayerIndex];
      if (!viewer || viewer.hand.length === 0) {
        this.cachedEval = null;
        this.cachedMeldedIds = /* @__PURE__ */ new Set();
        this.cachedBreakAfterIndices = /* @__PURE__ */ new Set();
        this.updateWindowState();
        return;
      }
      const grouped = autoGroupHand(viewer.hand, this.wildRank);
      this.cachedEval = grouped.evaluation;
      const sizes = normalizeGroupSizes(viewer.hand.length, viewer.groupSizes);
      viewer.groupSizes = sizes;
      if (this.customOrderedPlayers.has(viewer.id) && sizes.length > 1) {
        const explicitBreaks = /* @__PURE__ */ new Set();
        const melded = /* @__PURE__ */ new Set();
        let acc = 0;
        for (let g = 0; g < sizes.length; g++) {
          const slice = viewer.hand.slice(acc, acc + sizes[g]);
          const cls = classifyGroup(slice, this.wildRank);
          if (cls.type !== "invalid") {
            for (const c of slice) melded.add(c.id);
          } else if (slice.length > 6) {
            const sub = findContiguousMelds(slice, this.wildRank);
            for (const id of sub.meldedIds) melded.add(id);
          }
          acc += sizes[g];
          if (g < sizes.length - 1 && acc - 1 < viewer.hand.length - 1) {
            explicitBreaks.add(acc - 1);
          }
        }
        this.cachedBreakAfterIndices = explicitBreaks;
        this.cachedMeldedIds = melded;
      } else {
        const contiguous = findContiguousMelds(viewer.hand, this.wildRank);
        this.cachedBreakAfterIndices = contiguous.breakAfterIndices;
        const melded = new Set(contiguous.meldedIds);
        if (!this.customOrderedPlayers.has(viewer.id)) {
          for (const g of grouped.evaluation.groups) {
            if (g.type !== "invalid") {
              for (const c of g.cards) {
                melded.add(c.id);
              }
            }
          }
        }
        this.cachedMeldedIds = melded;
      }
      this.updateWindowState();
    }
    step(dt) {
      if (this.paused) return;
      if (this.screen === "playing") {
        this.stepAi(dt);
      }
      this.table.step(dt);
      this.renderFrame();
    }
    renderFrame() {
      const viewer = this.players[this.viewingPlayerIndex];
      const hasExplicitGroups = !!viewer && this.customOrderedPlayers.has(viewer.id) && viewer.groupSizes.length > 1;
      this.table.render({
        screen: this.screen,
        players: this.players,
        viewingPlayerIndex: this.viewingPlayerIndex,
        currentPlayerIndex: this.currentPlayerIndex,
        turnPhase: this.turnPhase,
        stockCount: this.stock.length,
        discardPile: this.discardPile,
        cutJokerCard: this.cutJokerCard,
        wildRank: this.wildRank,
        meldedCardIds: this.cachedMeldedIds,
        selectedCardIds: this.selectedCardIds,
        groupBreakAfterIndices: this.cachedBreakAfterIndices,
        hasExplicitGroups,
        evaluation: this.cachedEval
      });
      if (!this.handActionBar.classList.contains("hidden")) {
        this.handActionBar.style.top = `${this.table.getActionBarY()}px`;
      }
    }
    loop(now) {
      const dt = Math.min(0.05, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      this.step(dt);
      requestAnimationFrame((t) => this.loop(t));
    }
    updateWindowState() {
      if (!window.game) return;
      const viewer = this.players[this.viewingPlayerIndex];
      const evalData = this.cachedEval;
      const active = this.players[this.currentPlayerIndex];
      window.game.state = {
        screen: this.screen,
        score: viewer ? viewer.cumulativeScore : 0,
        lives: 1,
        player: {
          name: viewer ? viewer.name : "You",
          handCount: viewer ? viewer.hand.length : 0,
          deadwoodPoints: evalData ? evalData.cappedPoints : 0,
          pureSeqCount: evalData ? evalData.pureSeqCount : 0,
          canDeclare: evalData ? evalData.isValidDeclaration : false,
          selectedCount: this.selectedCardIds.size,
          groupSizes: viewer ? [...viewer.groupSizes] : []
        },
        round: this.round,
        turnPhase: this.turnPhase,
        currentPlayerIndex: this.currentPlayerIndex,
        currentPlayerName: active ? active.name : "",
        playerCount: this.playerCount,
        mode: this.mode,
        stockCount: this.stock.length,
        discardCount: this.discardPile.length,
        wildRank: this.wildRank
      };
    }
    registerWindowHandle() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 1,
          player: {
            name: "You",
            handCount: 0,
            deadwoodPoints: 0,
            pureSeqCount: 0,
            canDeclare: false,
            selectedCount: 0,
            groupSizes: []
          },
          round: 1,
          turnPhase: "draw",
          currentPlayerIndex: 0,
          currentPlayerName: "",
          playerCount: this.playerCount,
          mode: this.mode,
          stockCount: 0,
          discardCount: 0,
          wildRank: 1
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.step(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startMatch: (playerCount, mode) => {
          this.startNewMatch(
            playerCount ?? this.playerCount,
            mode ?? this.mode
          );
        },
        autoGroup: () => {
          this.refreshViewingEvaluation();
        },
        sortBySuit: () => {
          this.resetViewingHandToSuitSort();
        },
        sortByRank: () => {
          this.refreshViewingEvaluation();
        },
        debugShowSummary: () => {
          if (this.screen === "playing" && this.players.length > 0) {
            this.finishRoundWithWinner(0);
          }
        }
      };
    }
  };
  function boot() {
    const start = () => new GrandMeldsGame();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start).catch(start);
    } else {
      start();
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvcnVtbXkvcnVsZXMudHMiLCAiLi4vc3JjL3JlbmRlcmVyL3RhYmxlQ2FudmFzLnRzIiwgIi4uL3NyYy9ydW1teS9haS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2RyYXcnXG4gIHwgJ2Rpc2NhcmQnXG4gIHwgJ3NlbGVjdCdcbiAgfCAnc2h1ZmZsZSdcbiAgfCAnbWVsZCdcbiAgfCAnd2luJ1xuICB8ICdpbnZhbGlkJ1xuICB8ICdjbGljayc7XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGluaXQoaW5pdGlhbE11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fbG91bmdlLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yMixcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBtYXA6IFJlY29yZDxTZnhLZXksIHsgcGF0aDogc3RyaW5nOyB2b2w6IG51bWJlciB9PiA9IHtcbiAgICAgIGRyYXc6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9jYXJkX2RyYXcud2F2Jywgdm9sOiAwLjU1IH0sXG4gICAgICBkaXNjYXJkOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vY2FyZF9kaXNjYXJkLndhdicsIHZvbDogMC42IH0sXG4gICAgICBzZWxlY3Q6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9jYXJkX3NlbGVjdC53YXYnLCB2b2w6IDAuNCB9LFxuICAgICAgc2h1ZmZsZTogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL2NhcmRfc2h1ZmZsZS53YXYnLCB2b2w6IDAuNTUgfSxcbiAgICAgIG1lbGQ6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9tZWxkX2NoaW1lLndhdicsIHZvbDogMC42IH0sXG4gICAgICB3aW46IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby93aW5fZmFuZmFyZS53YXYnLCB2b2w6IDAuNyB9LFxuICAgICAgaW52YWxpZDogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL2ludmFsaWRfYnV6ei53YXYnLCB2b2w6IDAuNSB9LFxuICAgICAgY2xpY2s6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLCB2b2w6IDAuMzggfSxcbiAgICB9O1xuXG4gICAgZm9yIChjb25zdCBba2V5LCBjZmddIG9mIE9iamVjdC5lbnRyaWVzKG1hcCkgYXMgW1xuICAgICAgU2Z4S2V5LFxuICAgICAgeyBwYXRoOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0sXG4gICAgXVtdKSB7XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtjZmcucGF0aF0sXG4gICAgICAgIHZvbHVtZTogY2ZnLnZvbCxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgY3R4ID0gSG93bGVyLmN0eDtcbiAgICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGNvbnRleHQgZXJyb3JzIGluIGhlYWRsZXNzIGJyb3dzZXJzXG4gICAgfVxuICAgIHRoaXMuc3RhcnRCZ21JZk5lZWRlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEJnbUlmTmVlZGVkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLmJnbVN0YXJ0ZWQgfHwgIXRoaXMuYmdtKSByZXR1cm47XG4gICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IHJlamVjdGlvbnNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmICghc291bmQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBuby1vcFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZCA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdncmFuZF9tZWxkc18yMV9zdGF0c192MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBtYXRjaGVzUGxheWVkOiAwLFxuICBtYXRjaGVzV29uOiAwLFxuICByb3VuZHNXb246IDAsXG4gIG11dGVkOiBmYWxzZSxcbiAgcHJlZmVycmVkUGxheWVyczogNCxcbiAgcHJlZmVycmVkTW9kZTogJ2FpJyxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHJlYWRGYWxsYmFjazxUPihrZXk6IHN0cmluZywgZmFsbGJhY2s6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ICE9IG51bGwpIHtcbiAgICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IHVzZSBpbi1tZW1vcnkgTWFwXG4gIH1cbiAgcmV0dXJuIChtZW1vcnlGYWxsYmFjay5oYXMoa2V5KSA/IChtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSBhcyBUKSA6IGZhbGxiYWNrKTtcbn1cblxuZnVuY3Rpb24gd3JpdGVGYWxsYmFjayhrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIEpTT04uc3RyaW5naWZ5KHZhbHVlKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IHNpbGVudGx5IGtlZXAgaW4tbWVtb3J5IGZhbGxiYWNrXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgbGV0IHJhdzogdW5rbm93biA9IG51bGw7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJhdyA9IG51bGw7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIHJhdyA9IHJlYWRGYWxsYmFjayhTVE9SQUdFX0tFWSwgbnVsbCk7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgcGxheWVycyA9XG4gICAgb2JqLnByZWZlcnJlZFBsYXllcnMgPT09IDIgfHxcbiAgICBvYmoucHJlZmVycmVkUGxheWVycyA9PT0gMyB8fFxuICAgIG9iai5wcmVmZXJyZWRQbGF5ZXJzID09PSA0XG4gICAgICA/IG9iai5wcmVmZXJyZWRQbGF5ZXJzXG4gICAgICA6IERFRkFVTFRfU0FWRS5wcmVmZXJyZWRQbGF5ZXJzO1xuICBjb25zdCBtb2RlID1cbiAgICBvYmoucHJlZmVycmVkTW9kZSA9PT0gJ2FpJyB8fCBvYmoucHJlZmVycmVkTW9kZSA9PT0gJ3Bhc3NfYW5kX3BsYXknXG4gICAgICA/IG9iai5wcmVmZXJyZWRNb2RlXG4gICAgICA6IERFRkFVTFRfU0FWRS5wcmVmZXJyZWRNb2RlO1xuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBtYXRjaGVzUGxheWVkOiBOdW1iZXIuaXNGaW5pdGUob2JqLm1hdGNoZXNQbGF5ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIG9iai5tYXRjaGVzUGxheWVkISlcbiAgICAgIDogMCxcbiAgICBtYXRjaGVzV29uOiBOdW1iZXIuaXNGaW5pdGUob2JqLm1hdGNoZXNXb24pXG4gICAgICA/IE1hdGgubWF4KDAsIG9iai5tYXRjaGVzV29uISlcbiAgICAgIDogMCxcbiAgICByb3VuZHNXb246IE51bWJlci5pc0Zpbml0ZShvYmoucm91bmRzV29uKVxuICAgICAgPyBNYXRoLm1heCgwLCBvYmoucm91bmRzV29uISlcbiAgICAgIDogMCxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICAgIHByZWZlcnJlZFBsYXllcnM6IHBsYXllcnMsXG4gICAgcHJlZmVycmVkTW9kZTogbW9kZSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICB3cml0ZUZhbGxiYWNrKFNUT1JBR0VfS0VZLCBkYXRhKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXREYXRhOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZSgoKSA9PiAoeyBbU1RPUkFHRV9LRVldOiBnZXREYXRhKCkgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDE1MDAwLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgeyBDYXJkLCBDYXJkR3JvdXAsIEhhbmRFdmFsdWF0aW9uLCBNZWxkVHlwZSwgUmFuaywgU3VpdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNVSVRTOiBTdWl0W10gPSBbJ1MnLCAnSCcsICdDJywgJ0QnXTtcblxuZXhwb3J0IGNvbnN0IFNVSVRfT1JERVI6IFJlY29yZDxTdWl0LCBudW1iZXI+ID0ge1xuICBTOiAwLFxuICBIOiAxLFxuICBDOiAyLFxuICBEOiAzLFxuICBKOiA0LFxufTtcblxuZXhwb3J0IGNvbnN0IFNVSVRfU1lNQk9MOiBSZWNvcmQ8U3VpdCwgc3RyaW5nPiA9IHtcbiAgUzogJ1x1MjY2MCcsXG4gIEg6ICdcdTI2NjUnLFxuICBEOiAnXHUyNjY2JyxcbiAgQzogJ1x1MjY2MycsXG4gIEo6ICdcdTI2MDUnLFxufTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJhbmtMYWJlbChyYW5rOiBSYW5rKTogc3RyaW5nIHtcbiAgc3dpdGNoIChyYW5rKSB7XG4gICAgY2FzZSAwOlxuICAgICAgcmV0dXJuICdKS1InO1xuICAgIGNhc2UgMTpcbiAgICAgIHJldHVybiAnQSc7XG4gICAgY2FzZSAxMTpcbiAgICAgIHJldHVybiAnSic7XG4gICAgY2FzZSAxMjpcbiAgICAgIHJldHVybiAnUSc7XG4gICAgY2FzZSAxMzpcbiAgICAgIHJldHVybiAnSyc7XG4gICAgZGVmYXVsdDpcbiAgICAgIHJldHVybiBTdHJpbmcocmFuayk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcmRTaG9ydExhYmVsKGNhcmQ6IENhcmQpOiBzdHJpbmcge1xuICBpZiAoY2FyZC5pc1ByaW50ZWRKb2tlcikgcmV0dXJuICdcdTI2MDVKS1InO1xuICByZXR1cm4gYCR7cmFua0xhYmVsKGNhcmQucmFuayl9JHtTVUlUX1NZTUJPTFtjYXJkLnN1aXRdfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1dpbGRDYXJkKGNhcmQ6IENhcmQsIHdpbGRSYW5rOiBSYW5rKTogYm9vbGVhbiB7XG4gIHJldHVybiBjYXJkLmlzUHJpbnRlZEpva2VyIHx8ICh3aWxkUmFuayAhPT0gMCAmJiBjYXJkLnJhbmsgPT09IHdpbGRSYW5rKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcmRQb2ludFZhbHVlKGNhcmQ6IENhcmQsIHdpbGRSYW5rOiBSYW5rKTogbnVtYmVyIHtcbiAgaWYgKGlzV2lsZENhcmQoY2FyZCwgd2lsZFJhbmspKSByZXR1cm4gMDtcbiAgaWYgKGNhcmQucmFuayA9PT0gMSB8fCBjYXJkLnJhbmsgPj0gMTEpIHJldHVybiAxMDtcbiAgcmV0dXJuIGNhcmQucmFuaztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZURlY2socGxheWVyQ291bnQ6IDIgfCAzIHwgNCk6IENhcmRbXSB7XG4gIGNvbnN0IG51bURlY2tzID0gcGxheWVyQ291bnQgPT09IDIgPyAyIDogMztcbiAgY29uc3QgY2FyZHM6IENhcmRbXSA9IFtdO1xuICBsZXQgbmV4dElkID0gMTtcbiAgZm9yIChsZXQgZCA9IDA7IGQgPCBudW1EZWNrczsgZCsrKSB7XG4gICAgZm9yIChjb25zdCBzdWl0IG9mIFNVSVRTKSB7XG4gICAgICBmb3IgKGxldCByID0gMTsgciA8PSAxMzsgcisrKSB7XG4gICAgICAgIGNhcmRzLnB1c2goe1xuICAgICAgICAgIGlkOiBuZXh0SWQrKyxcbiAgICAgICAgICBkZWNrOiBkLFxuICAgICAgICAgIHN1aXQsXG4gICAgICAgICAgcmFuazogciBhcyBSYW5rLFxuICAgICAgICAgIGlzUHJpbnRlZEpva2VyOiBmYWxzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIC8vIDEgUHJpbnRlZCBKb2tlciBwZXIgZGVjayAoMiBmb3IgMnAgPSAxMDYgY2FyZHMsIDMgZm9yIDMtNHAgPSAxNTkgY2FyZHMpXG4gICAgY2FyZHMucHVzaCh7XG4gICAgICBpZDogbmV4dElkKyssXG4gICAgICBkZWNrOiBkLFxuICAgICAgc3VpdDogJ0onLFxuICAgICAgcmFuazogMCxcbiAgICAgIGlzUHJpbnRlZEpva2VyOiB0cnVlLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiBjYXJkcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNodWZmbGVDYXJkczxUPihpdGVtczogVFtdLCBybmc6ICgpID0+IG51bWJlciA9IE1hdGgucmFuZG9tKTogVFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLml0ZW1zXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3Iocm5nKCkgKiAoaSArIDEpKTtcbiAgICBjb25zdCB0bXAgPSBhcnJbaV07XG4gICAgYXJyW2ldID0gYXJyW2pdO1xuICAgIGFycltqXSA9IHRtcDtcbiAgfVxuICByZXR1cm4gYXJyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc29ydENhcmRzQnlTdWl0KGNhcmRzOiBDYXJkW10pOiBDYXJkW10ge1xuICByZXR1cm4gWy4uLmNhcmRzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgaWYgKGEuaXNQcmludGVkSm9rZXIgIT09IGIuaXNQcmludGVkSm9rZXIpIHJldHVybiBhLmlzUHJpbnRlZEpva2VyID8gMSA6IC0xO1xuICAgIGlmIChTVUlUX09SREVSW2Euc3VpdF0gIT09IFNVSVRfT1JERVJbYi5zdWl0XSkge1xuICAgICAgcmV0dXJuIFNVSVRfT1JERVJbYS5zdWl0XSAtIFNVSVRfT1JERVJbYi5zdWl0XTtcbiAgICB9XG4gICAgaWYgKGEucmFuayAhPT0gYi5yYW5rKSByZXR1cm4gYS5yYW5rIC0gYi5yYW5rO1xuICAgIHJldHVybiBhLmlkIC0gYi5pZDtcbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzb3J0Q2FyZHNCeVJhbmsoY2FyZHM6IENhcmRbXSk6IENhcmRbXSB7XG4gIHJldHVybiBbLi4uY2FyZHNdLnNvcnQoKGEsIGIpID0+IHtcbiAgICBpZiAoYS5pc1ByaW50ZWRKb2tlciAhPT0gYi5pc1ByaW50ZWRKb2tlcikgcmV0dXJuIGEuaXNQcmludGVkSm9rZXIgPyAxIDogLTE7XG4gICAgaWYgKGEucmFuayAhPT0gYi5yYW5rKSByZXR1cm4gYS5yYW5rIC0gYi5yYW5rO1xuICAgIGlmIChTVUlUX09SREVSW2Euc3VpdF0gIT09IFNVSVRfT1JERVJbYi5zdWl0XSkge1xuICAgICAgcmV0dXJuIFNVSVRfT1JERVJbYS5zdWl0XSAtIFNVSVRfT1JERVJbYi5zdWl0XTtcbiAgICB9XG4gICAgcmV0dXJuIGEuaWQgLSBiLmlkO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gYXJlQ29uc2VjdXRpdmUoc29ydGVkUmFua3M6IG51bWJlcltdKTogYm9vbGVhbiB7XG4gIGZvciAobGV0IGkgPSAxOyBpIDwgc29ydGVkUmFua3MubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoc29ydGVkUmFua3NbaV0gIT09IHNvcnRlZFJhbmtzW2kgLSAxXSArIDEpIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUHVyZVNlcXVlbmNlKGNhcmRzOiBDYXJkW10pOiBib29sZWFuIHtcbiAgaWYgKGNhcmRzLmxlbmd0aCA8IDMgfHwgY2FyZHMubGVuZ3RoID4gMTMpIHJldHVybiBmYWxzZTtcbiAgZm9yIChjb25zdCBjIG9mIGNhcmRzKSB7XG4gICAgaWYgKGMuaXNQcmludGVkSm9rZXIpIHJldHVybiBmYWxzZTtcbiAgfVxuICBjb25zdCBzdWl0ID0gY2FyZHNbMF0uc3VpdDtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPCBjYXJkcy5sZW5ndGg7IGkrKykge1xuICAgIGlmIChjYXJkc1tpXS5zdWl0ICE9PSBzdWl0KSByZXR1cm4gZmFsc2U7XG4gIH1cbiAgY29uc3QgcmFua3NMb3cgPSBjYXJkcy5tYXAoKGMpID0+IGMucmFuaykuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICBpZiAoYXJlQ29uc2VjdXRpdmUocmFua3NMb3cpKSByZXR1cm4gdHJ1ZTtcblxuICBpZiAocmFua3NMb3dbMF0gPT09IDEpIHtcbiAgICBjb25zdCByYW5rc0hpZ2ggPSByYW5rc0xvdy5tYXAoKHIpID0+IChyID09PSAxID8gMTQgOiByKSkuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIGlmIChhcmVDb25zZWN1dGl2ZShyYW5rc0hpZ2gpKSByZXR1cm4gdHJ1ZTtcbiAgfVxuICByZXR1cm4gZmFsc2U7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0ltcHVyZVNlcXVlbmNlKGNhcmRzOiBDYXJkW10sIHdpbGRSYW5rOiBSYW5rKTogYm9vbGVhbiB7XG4gIGlmIChjYXJkcy5sZW5ndGggPCAzIHx8IGNhcmRzLmxlbmd0aCA+IDEzKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IG5hdHVyYWxzOiBDYXJkW10gPSBbXTtcbiAgbGV0IHdpbGRDb3VudCA9IDA7XG4gIGZvciAoY29uc3QgYyBvZiBjYXJkcykge1xuICAgIGlmIChpc1dpbGRDYXJkKGMsIHdpbGRSYW5rKSkge1xuICAgICAgd2lsZENvdW50Kys7XG4gICAgfSBlbHNlIHtcbiAgICAgIG5hdHVyYWxzLnB1c2goYyk7XG4gICAgfVxuICB9XG4gIGlmIChuYXR1cmFscy5sZW5ndGggPT09IDApIHJldHVybiB0cnVlO1xuICBjb25zdCBzdWl0ID0gbmF0dXJhbHNbMF0uc3VpdDtcbiAgY29uc3QgcmFua1NldCA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IGMgb2YgbmF0dXJhbHMpIHtcbiAgICBpZiAoYy5zdWl0ICE9PSBzdWl0KSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHJhbmtTZXQuaGFzKGMucmFuaykpIHJldHVybiBmYWxzZTtcbiAgICByYW5rU2V0LmFkZChjLnJhbmspO1xuICB9XG5cbiAgLy8gQWNlLWxvdyBjaGVja1xuICBjb25zdCBsb3dSYW5rcyA9IFsuLi5yYW5rU2V0XS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIGNvbnN0IGxvd1NwYW4gPSBsb3dSYW5rc1tsb3dSYW5rcy5sZW5ndGggLSAxXSAtIGxvd1JhbmtzWzBdICsgMTtcbiAgaWYgKGxvd1NwYW4gPD0gY2FyZHMubGVuZ3RoICYmIGxvd1NwYW4gLSBuYXR1cmFscy5sZW5ndGggPD0gd2lsZENvdW50KSB7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvLyBBY2UtaGlnaCBjaGVja1xuICBpZiAocmFua1NldC5oYXMoMSkpIHtcbiAgICBjb25zdCBoaWdoUmFua3MgPSBbLi4ucmFua1NldF1cbiAgICAgIC5tYXAoKHIpID0+IChyID09PSAxID8gMTQgOiByKSlcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gICAgY29uc3QgaGlnaFNwYW4gPSBoaWdoUmFua3NbaGlnaFJhbmtzLmxlbmd0aCAtIDFdIC0gaGlnaFJhbmtzWzBdICsgMTtcbiAgICBpZiAoaGlnaFNwYW4gPD0gY2FyZHMubGVuZ3RoICYmIGhpZ2hTcGFuIC0gbmF0dXJhbHMubGVuZ3RoIDw9IHdpbGRDb3VudCkge1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuICB9XG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU2V0KGNhcmRzOiBDYXJkW10sIHdpbGRSYW5rOiBSYW5rKTogYm9vbGVhbiB7XG4gIGlmIChjYXJkcy5sZW5ndGggPCAzIHx8IGNhcmRzLmxlbmd0aCA+IDQpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgbmF0dXJhbHM6IENhcmRbXSA9IFtdO1xuICBmb3IgKGNvbnN0IGMgb2YgY2FyZHMpIHtcbiAgICBpZiAoIWlzV2lsZENhcmQoYywgd2lsZFJhbmspKSB7XG4gICAgICBuYXR1cmFscy5wdXNoKGMpO1xuICAgIH1cbiAgfVxuICBpZiAobmF0dXJhbHMubGVuZ3RoID09PSAwKSByZXR1cm4gdHJ1ZTtcbiAgY29uc3QgdGFyZ2V0UmFuayA9IG5hdHVyYWxzWzBdLnJhbms7XG4gIGNvbnN0IHVzZWRTdWl0cyA9IG5ldyBTZXQ8U3VpdD4oKTtcbiAgZm9yIChjb25zdCBjIG9mIG5hdHVyYWxzKSB7XG4gICAgaWYgKGMucmFuayAhPT0gdGFyZ2V0UmFuaykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh1c2VkU3VpdHMuaGFzKGMuc3VpdCkpIHJldHVybiBmYWxzZTtcbiAgICB1c2VkU3VpdHMuYWRkKGMuc3VpdCk7XG4gIH1cbiAgcmV0dXJuIHRydWU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbGFzc2lmeUdyb3VwKGNhcmRzOiBDYXJkW10sIHdpbGRSYW5rOiBSYW5rKTogQ2FyZEdyb3VwIHtcbiAgbGV0IHR5cGU6IE1lbGRUeXBlID0gJ2ludmFsaWQnO1xuICBsZXQgbGFiZWwgPSAnRGVhZHdvb2QnO1xuXG4gIGlmIChpc1B1cmVTZXF1ZW5jZShjYXJkcykpIHtcbiAgICB0eXBlID0gJ3B1cmVfc2VxJztcbiAgICBsYWJlbCA9ICdQdXJlIFNlcSc7XG4gIH0gZWxzZSBpZiAoaXNJbXB1cmVTZXF1ZW5jZShjYXJkcywgd2lsZFJhbmspKSB7XG4gICAgdHlwZSA9ICdpbXB1cmVfc2VxJztcbiAgICBsYWJlbCA9ICdJbXB1cmUgU2VxJztcbiAgfSBlbHNlIGlmIChpc1NldChjYXJkcywgd2lsZFJhbmspKSB7XG4gICAgdHlwZSA9ICdzZXQnO1xuICAgIGxhYmVsID0gJ1NldCc7XG4gIH1cblxuICBjb25zdCByYXdQb2ludHMgPSBjYXJkcy5yZWR1Y2UoKGFjYywgYykgPT4gYWNjICsgY2FyZFBvaW50VmFsdWUoYywgd2lsZFJhbmspLCAwKTtcbiAgY29uc3QgcG9pbnRzID0gdHlwZSA9PT0gJ2ludmFsaWQnID8gcmF3UG9pbnRzIDogMDtcblxuICByZXR1cm4ge1xuICAgIGNhcmRzLFxuICAgIHR5cGUsXG4gICAgcG9pbnRzLFxuICAgIGxhYmVsOiB0eXBlID09PSAnaW52YWxpZCcgPyBgVW5tZWxkZWQgKCR7cmF3UG9pbnRzfSlgIDogbGFiZWwsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzbGljZUhhbmRCeUdyb3VwcyhoYW5kOiBDYXJkW10sIGdyb3VwU2l6ZXM6IG51bWJlcltdKTogQ2FyZFtdW10ge1xuICBjb25zdCByZXN1bHQ6IENhcmRbXVtdID0gW107XG4gIGxldCBpZHggPSAwO1xuICBmb3IgKGNvbnN0IHNpemUgb2YgZ3JvdXBTaXplcykge1xuICAgIGlmIChzaXplIDw9IDApIGNvbnRpbnVlO1xuICAgIGNvbnN0IHNsaWNlID0gaGFuZC5zbGljZShpZHgsIGlkeCArIHNpemUpO1xuICAgIGlmIChzbGljZS5sZW5ndGggPiAwKSByZXN1bHQucHVzaChzbGljZSk7XG4gICAgaWR4ICs9IHNpemU7XG4gIH1cbiAgaWYgKGlkeCA8IGhhbmQubGVuZ3RoKSB7XG4gICAgcmVzdWx0LnB1c2goaGFuZC5zbGljZShpZHgpKTtcbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplR3JvdXBTaXplcyhoYW5kTGVuZ3RoOiBudW1iZXIsIGdyb3VwU2l6ZXM6IG51bWJlcltdKTogbnVtYmVyW10ge1xuICBjb25zdCBjbGVhbjogbnVtYmVyW10gPSBbXTtcbiAgbGV0IHN1bSA9IDA7XG4gIGZvciAoY29uc3QgcyBvZiBncm91cFNpemVzKSB7XG4gICAgaWYgKHMgPD0gMCkgY29udGludWU7XG4gICAgY29uc3QgdGFrZSA9IE1hdGgubWluKHMsIGhhbmRMZW5ndGggLSBzdW0pO1xuICAgIGlmICh0YWtlID4gMCkge1xuICAgICAgY2xlYW4ucHVzaCh0YWtlKTtcbiAgICAgIHN1bSArPSB0YWtlO1xuICAgIH1cbiAgICBpZiAoc3VtID49IGhhbmRMZW5ndGgpIGJyZWFrO1xuICB9XG4gIGlmIChzdW0gPCBoYW5kTGVuZ3RoKSB7XG4gICAgaWYgKGNsZWFuLmxlbmd0aCA+IDApIHtcbiAgICAgIGNsZWFuW2NsZWFuLmxlbmd0aCAtIDFdICs9IGhhbmRMZW5ndGggLSBzdW07XG4gICAgfSBlbHNlIHtcbiAgICAgIGNsZWFuLnB1c2goaGFuZExlbmd0aCk7XG4gICAgfVxuICB9XG4gIHJldHVybiBjbGVhbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlR3JvdXBlZEhhbmQoXG4gIGhhbmQ6IENhcmRbXSxcbiAgZ3JvdXBTaXplczogbnVtYmVyW10sXG4gIHdpbGRSYW5rOiBSYW5rXG4pOiBIYW5kRXZhbHVhdGlvbiB7XG4gIGNvbnN0IHNsaWNlcyA9IHNsaWNlSGFuZEJ5R3JvdXBzKGhhbmQsIGdyb3VwU2l6ZXMpO1xuICBjb25zdCBncm91cHMgPSBzbGljZXMubWFwKChjYXJkcykgPT4gY2xhc3NpZnlHcm91cChjYXJkcywgd2lsZFJhbmspKTtcblxuICBsZXQgcHVyZVNlcUNvdW50ID0gMDtcbiAgbGV0IGltcHVyZVNlcUNvdW50ID0gMDtcbiAgbGV0IHNldENvdW50ID0gMDtcbiAgbGV0IGludmFsaWRDb3VudCA9IDA7XG5cbiAgZm9yIChjb25zdCBnIG9mIGdyb3Vwcykge1xuICAgIGlmIChnLnR5cGUgPT09ICdwdXJlX3NlcScpIHB1cmVTZXFDb3VudCsrO1xuICAgIGVsc2UgaWYgKGcudHlwZSA9PT0gJ2ltcHVyZV9zZXEnKSBpbXB1cmVTZXFDb3VudCsrO1xuICAgIGVsc2UgaWYgKGcudHlwZSA9PT0gJ3NldCcpIHNldENvdW50Kys7XG4gICAgZWxzZSBpbnZhbGlkQ291bnQrKztcbiAgfVxuXG4gIGNvbnN0IHRvdGFsU2VxQ291bnQgPSBwdXJlU2VxQ291bnQgKyBpbXB1cmVTZXFDb3VudDtcbiAgY29uc3QgaGFzUHVyZSA9IHB1cmVTZXFDb3VudCA+PSAxO1xuICBjb25zdCBoYXNUd29TZXEgPSB0b3RhbFNlcUNvdW50ID49IDI7XG5cbiAgLy8gU3RhbmRhcmQgMjEtY2FyZCBydW1teSBkZWFkd29vZCBzY29yaW5nOlxuICAvLyAtIElmIHBsYXllciBoYXMgTk8gcHVyZSBzZXF1ZW5jZSwgYWxsIG5vbi13aWxkIGNhcmRzIGNvdW50IGFzIGRlYWR3b29kLlxuICAvLyAtIElmIHBsYXllciBoYXMgMSBwdXJlIHNlcXVlbmNlIGJ1dCA8IDIgc2VxdWVuY2VzLCBvbmx5IHB1cmUgc2VxdWVuY2VzIGFyZSBleGVtcHQuXG4gIC8vIC0gSWYgcGxheWVyIGhhcyA+PSAxIHB1cmUgc2VxdWVuY2UgYW5kID49IDIgc2VxdWVuY2VzLCBhbGwgdmFsaWQgbWVsZHMgYXJlIGV4ZW1wdC5cbiAgbGV0IGRlYWR3b29kUG9pbnRzID0gMDtcbiAgZm9yIChjb25zdCBnIG9mIGdyb3Vwcykge1xuICAgIGNvbnN0IHJhd1B0cyA9IGcuY2FyZHMucmVkdWNlKChzLCBjKSA9PiBzICsgY2FyZFBvaW50VmFsdWUoYywgd2lsZFJhbmspLCAwKTtcbiAgICBpZiAoZy50eXBlID09PSAncHVyZV9zZXEnKSB7XG4gICAgICAvLyBQdXJlIHNlcXVlbmNlIGFsd2F5cyBleGVtcHQgb25jZSBmb3JtZWRcbiAgICAgIGNvbnRpbnVlO1xuICAgIH0gZWxzZSBpZiAoZy50eXBlID09PSAnaW1wdXJlX3NlcScpIHtcbiAgICAgIGlmICghaGFzUHVyZSkgZGVhZHdvb2RQb2ludHMgKz0gcmF3UHRzO1xuICAgIH0gZWxzZSBpZiAoZy50eXBlID09PSAnc2V0Jykge1xuICAgICAgaWYgKCFoYXNQdXJlIHx8ICFoYXNUd29TZXEpIGRlYWR3b29kUG9pbnRzICs9IHJhd1B0cztcbiAgICB9IGVsc2Uge1xuICAgICAgZGVhZHdvb2RQb2ludHMgKz0gcmF3UHRzO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNhcHBlZFBvaW50cyA9IE1hdGgubWluKDgwLCBkZWFkd29vZFBvaW50cyk7XG4gIGNvbnN0IGlzVmFsaWREZWNsYXJhdGlvbiA9XG4gICAgaGFuZC5sZW5ndGggPT09IDIxICYmIGludmFsaWRDb3VudCA9PT0gMCAmJiBoYXNQdXJlICYmIGhhc1R3b1NlcTtcblxuICBsZXQgc3RhdHVzTWVzc2FnZSA9ICcnO1xuICBpZiAoaXNWYWxpZERlY2xhcmF0aW9uKSB7XG4gICAgc3RhdHVzTWVzc2FnZSA9ICdWYWxpZCAyMS1DYXJkIEhhbmQgXHUyMDE0IFJlYWR5IHRvIERlY2xhcmUhJztcbiAgfSBlbHNlIGlmICghaGFzUHVyZSkge1xuICAgIHN0YXR1c01lc3NhZ2UgPSAnTmVlZCBhdCBsZWFzdCAxIFB1cmUgU2VxdWVuY2UnO1xuICB9IGVsc2UgaWYgKCFoYXNUd29TZXEpIHtcbiAgICBzdGF0dXNNZXNzYWdlID0gJ05lZWQgMSBtb3JlIFNlcXVlbmNlIChQdXJlIG9yIEltcHVyZSknO1xuICB9IGVsc2UgaWYgKGludmFsaWRDb3VudCA+IDApIHtcbiAgICBzdGF0dXNNZXNzYWdlID0gYCR7ZGVhZHdvb2RQb2ludHN9IHB0cyB1bm1lbGRlZGA7XG4gIH0gZWxzZSBpZiAoaGFuZC5sZW5ndGggPT09IDIyKSB7XG4gICAgc3RhdHVzTWVzc2FnZSA9ICdTZWxlY3QgMSBjYXJkIHRvIERpc2NhcmQgb3IgRGVjbGFyZSc7XG4gIH0gZWxzZSB7XG4gICAgc3RhdHVzTWVzc2FnZSA9IGAke2RlYWR3b29kUG9pbnRzfSBwdHNgO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBncm91cHMsXG4gICAgcHVyZVNlcUNvdW50LFxuICAgIGltcHVyZVNlcUNvdW50LFxuICAgIHNldENvdW50LFxuICAgIGRlYWR3b29kUG9pbnRzLFxuICAgIGNhcHBlZFBvaW50cyxcbiAgICBpc1ZhbGlkRGVjbGFyYXRpb24sXG4gICAgc3RhdHVzTWVzc2FnZSxcbiAgfTtcbn1cblxuLyoqXG4gKiBTbWFydCBtZWxkIHBhcnRpdGlvbmVyIHRoYXQgb3JnYW5pemVzIGEgaGFuZCBpbnRvOlxuICogMSkgUHVyZSBTZXF1ZW5jZXMgKHByZWZlcnJpbmcgYXQgbGVhc3QgMSwgYW5kIHNwbGl0dGluZyA2KyBjYXJkIHJ1bnMgaWYgbmVlZGVkKVxuICogMikgSW1wdXJlIFNlcXVlbmNlcyAodXNpbmcgd2lsZGNhcmRzIHRvIGJyaWRnZSBnYXBzIC8gY29tcGxldGUgMm5kIHNlcXVlbmNlKVxuICogMykgVmFsaWQgU2V0cyAoMy00IGNhcmRzIG9mIHNhbWUgcmFuaywgZGlzdGluY3Qgc3VpdHMpXG4gKiA0KSBSZW1haW5pbmcgVW5tZWxkZWQgRGVhZHdvb2QgKHNvcnRlZCBuZWF0bHkpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBhdXRvR3JvdXBIYW5kKFxuICBjYXJkczogQ2FyZFtdLFxuICB3aWxkUmFuazogUmFua1xuKTogeyBoYW5kOiBDYXJkW107IGdyb3VwU2l6ZXM6IG51bWJlcltdOyBldmFsdWF0aW9uOiBIYW5kRXZhbHVhdGlvbiB9IHtcbiAgY29uc3QgcG9vbCA9IFsuLi5jYXJkc107XG4gIGNvbnN0IG1lbGRzOiBDYXJkW11bXSA9IFtdO1xuXG4gIGNvbnN0IHJlbW92ZUNhcmRzID0gKHRvUmVtb3ZlOiBDYXJkW10pID0+IHtcbiAgICBjb25zdCBpZHMgPSBuZXcgU2V0KHRvUmVtb3ZlLm1hcCgoYykgPT4gYy5pZCkpO1xuICAgIGZvciAobGV0IGkgPSBwb29sLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBpZiAoaWRzLmhhcyhwb29sW2ldLmlkKSkgcG9vbC5zcGxpY2UoaSwgMSk7XG4gICAgfVxuICB9O1xuXG4gIC8vIEhlbHBlcjogZXh0cmFjdCBwdXJlIHNlcXVlbmNlcyBmcm9tIGN1cnJlbnQgcG9vbCAobm9uLXByaW50ZWQtam9rZXIgY2FyZHMpXG4gIGNvbnN0IGV4dHJhY3RQdXJlU2VxdWVuY2VzID0gKCkgPT4ge1xuICAgIGxldCBmb3VuZCA9IHRydWU7XG4gICAgd2hpbGUgKGZvdW5kKSB7XG4gICAgICBmb3VuZCA9IGZhbHNlO1xuICAgICAgZm9yIChjb25zdCBzdWl0IG9mIFNVSVRTKSB7XG4gICAgICAgIGNvbnN0IHN1aXRlZCA9IHBvb2xcbiAgICAgICAgICAuZmlsdGVyKChjKSA9PiAhYy5pc1ByaW50ZWRKb2tlciAmJiBjLnN1aXQgPT09IHN1aXQpXG4gICAgICAgICAgLnNvcnQoKGEsIGIpID0+IGEucmFuayAtIGIucmFuayk7XG4gICAgICAgIGlmIChzdWl0ZWQubGVuZ3RoIDwgMykgY29udGludWU7XG5cbiAgICAgICAgLy8gQnVpbGQgbWFwIHJhbmsgLT4gYXZhaWxhYmxlIGNhcmRzIG9mIHRoaXMgc3VpdFxuICAgICAgICBjb25zdCBieVJhbmsgPSBuZXcgTWFwPG51bWJlciwgQ2FyZFtdPigpO1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2Ygc3VpdGVkKSB7XG4gICAgICAgICAgY29uc3QgbGlzdCA9IGJ5UmFuay5nZXQoYy5yYW5rKSA/PyBbXTtcbiAgICAgICAgICBsaXN0LnB1c2goYyk7XG4gICAgICAgICAgYnlSYW5rLnNldChjLnJhbmssIGxpc3QpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgUS1LLUEgZmlyc3QgaWYgQSBpcyBwcmVzZW50IGFuZCBLLCBRIHByZXNlbnQgKGFuZCBub3QgbmVlZGVkIGZvciBBLTItMylcbiAgICAgICAgaWYgKFxuICAgICAgICAgIGJ5UmFuay5oYXMoMTIpICYmXG4gICAgICAgICAgYnlSYW5rLmhhcygxMykgJiZcbiAgICAgICAgICBieVJhbmsuaGFzKDEpICYmXG4gICAgICAgICAgIShieVJhbmsuaGFzKDIpICYmIGJ5UmFuay5oYXMoMykpXG4gICAgICAgICkge1xuICAgICAgICAgIGNvbnN0IHJ1bjogQ2FyZFtdID0gW107XG4gICAgICAgICAgbGV0IHIgPSAxMjtcbiAgICAgICAgICB3aGlsZSAociA+PSAyICYmIGJ5UmFuay5oYXMociAtIDEpKSByLS07XG4gICAgICAgICAgZm9yIChsZXQgayA9IHI7IGsgPD0gMTM7IGsrKykge1xuICAgICAgICAgICAgcnVuLnB1c2goYnlSYW5rLmdldChrKSFbMF0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICBydW4ucHVzaChieVJhbmsuZ2V0KDEpIVswXSk7XG4gICAgICAgICAgaWYgKHJ1bi5sZW5ndGggPj0gNikge1xuICAgICAgICAgICAgLy8gU3BsaXQgaW50byAzICsgcmVzdCBzbyB3ZSBnZXQgMiBwdXJlIHNlcXVlbmNlc1xuICAgICAgICAgICAgY29uc3QgZmlyc3QgPSBydW4uc2xpY2UoMCwgMyk7XG4gICAgICAgICAgICBjb25zdCByZXN0ID0gcnVuLnNsaWNlKDMpO1xuICAgICAgICAgICAgbWVsZHMucHVzaChmaXJzdCwgcmVzdCk7XG4gICAgICAgICAgICByZW1vdmVDYXJkcyhydW4pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtZWxkcy5wdXNoKHJ1bik7XG4gICAgICAgICAgICByZW1vdmVDYXJkcyhydW4pO1xuICAgICAgICAgIH1cbiAgICAgICAgICBmb3VuZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTdGFuZGFyZCBhc2NlbmRpbmcgcnVucyAxLi4xM1xuICAgICAgICBsZXQgYmVzdFJ1bjogQ2FyZFtdID0gW107XG4gICAgICAgIGZvciAobGV0IHN0YXJ0ID0gMTsgc3RhcnQgPD0gMTE7IHN0YXJ0KyspIHtcbiAgICAgICAgICBpZiAoIWJ5UmFuay5oYXMoc3RhcnQpKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBydW46IENhcmRbXSA9IFtdO1xuICAgICAgICAgIGxldCByID0gc3RhcnQ7XG4gICAgICAgICAgd2hpbGUgKHIgPD0gMTMgJiYgYnlSYW5rLmhhcyhyKSkge1xuICAgICAgICAgICAgcnVuLnB1c2goYnlSYW5rLmdldChyKSFbMF0pO1xuICAgICAgICAgICAgcisrO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAocnVuLmxlbmd0aCA+PSAzICYmIHJ1bi5sZW5ndGggPiBiZXN0UnVuLmxlbmd0aCkge1xuICAgICAgICAgICAgYmVzdFJ1biA9IHJ1bjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYmVzdFJ1bi5sZW5ndGggPj0gMykge1xuICAgICAgICAgIGlmIChiZXN0UnVuLmxlbmd0aCA+PSA2KSB7XG4gICAgICAgICAgICBjb25zdCBmaXJzdCA9IGJlc3RSdW4uc2xpY2UoMCwgMyk7XG4gICAgICAgICAgICBjb25zdCByZXN0ID0gYmVzdFJ1bi5zbGljZSgzKTtcbiAgICAgICAgICAgIG1lbGRzLnB1c2goZmlyc3QsIHJlc3QpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBtZWxkcy5wdXNoKGJlc3RSdW4pO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZW1vdmVDYXJkcyhiZXN0UnVuKTtcbiAgICAgICAgICBmb3VuZCA9IHRydWU7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLy8gU3RlcCAxOiBFeHRyYWN0IFB1cmUgU2VxdWVuY2VzXG4gIGV4dHJhY3RQdXJlU2VxdWVuY2VzKCk7XG5cbiAgLy8gU2VwYXJhdGUgcmVtYWluaW5nIHBvb2wgaW50byBuYXR1cmFscyBhbmQgd2lsZHNcbiAgY29uc3QgZ2V0V2lsZHMgPSAoKSA9PiBwb29sLmZpbHRlcigoYykgPT4gaXNXaWxkQ2FyZChjLCB3aWxkUmFuaykpO1xuICBjb25zdCBnZXROYXR1cmFscyA9ICgpID0+IHBvb2wuZmlsdGVyKChjKSA9PiAhaXNXaWxkQ2FyZChjLCB3aWxkUmFuaykpO1xuXG4gIC8vIFN0ZXAgMjogRXh0cmFjdCBuYXR1cmFsIFNldHMgKDMgb3IgNCBjYXJkcyBvZiBzYW1lIHJhbmssIGRpZmZlcmVudCBzdWl0cylcbiAgLy8gT05MWSBpZiB3ZSBhbHJlYWR5IGhhdmUgPj0gMSBwdXJlIHNlcXVlbmNlIG9yIGlmIHdlIGRvbid0IHN0YXJ2ZSB3aWxkcyBuZWVkZWQgZm9yIHNlcXVlbmNlc1xuICBjb25zdCBleHRyYWN0TmF0dXJhbFNldHMgPSAoKSA9PiB7XG4gICAgY29uc3QgYnlSYW5rID0gbmV3IE1hcDxudW1iZXIsIENhcmRbXT4oKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgZ2V0TmF0dXJhbHMoKSkge1xuICAgICAgY29uc3QgYXJyID0gYnlSYW5rLmdldChjLnJhbmspID8/IFtdO1xuICAgICAgYXJyLnB1c2goYyk7XG4gICAgICBieVJhbmsuc2V0KGMucmFuaywgYXJyKTtcbiAgICB9XG4gICAgLy8gSGlnaC12YWx1ZSByYW5rcyBmaXJzdCBzbyB3ZSBzaGVkIG1heGltdW0gZGVhZHdvb2RcbiAgICBjb25zdCByYW5rc0Rlc2MgPSBbLi4uYnlSYW5rLmtleXMoKV0uc29ydCgoYSwgYikgPT4ge1xuICAgICAgY29uc3QgdmEgPSBhID09PSAxID8gMTQgOiBhO1xuICAgICAgY29uc3QgdmIgPSBiID09PSAxID8gMTQgOiBiO1xuICAgICAgcmV0dXJuIHZiIC0gdmE7XG4gICAgfSk7XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgcmFua3NEZXNjKSB7XG4gICAgICBsZXQgYXZhaWwgPSBieVJhbmsuZ2V0KHIpID8/IFtdO1xuICAgICAgd2hpbGUgKGF2YWlsLmxlbmd0aCA+PSAzKSB7XG4gICAgICAgIGNvbnN0IHBpY2tlZDogQ2FyZFtdID0gW107XG4gICAgICAgIGNvbnN0IHVzZWRTdWl0cyA9IG5ldyBTZXQ8U3VpdD4oKTtcbiAgICAgICAgZm9yIChjb25zdCBjIG9mIGF2YWlsKSB7XG4gICAgICAgICAgaWYgKCF1c2VkU3VpdHMuaGFzKGMuc3VpdCkpIHtcbiAgICAgICAgICAgIHVzZWRTdWl0cy5hZGQoYy5zdWl0KTtcbiAgICAgICAgICAgIHBpY2tlZC5wdXNoKGMpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocGlja2VkLmxlbmd0aCA+PSAzKSB7XG4gICAgICAgICAgbWVsZHMucHVzaChwaWNrZWQpO1xuICAgICAgICAgIHJlbW92ZUNhcmRzKHBpY2tlZCk7XG4gICAgICAgICAgY29uc3QgcGlja2VkSWRzID0gbmV3IFNldChwaWNrZWQubWFwKChjKSA9PiBjLmlkKSk7XG4gICAgICAgICAgYXZhaWwgPSBhdmFpbC5maWx0ZXIoKGMpID0+ICFwaWNrZWRJZHMuaGFzKGMuaWQpKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvLyBTdGVwIDM6IEZvcm0gSW1wdXJlIFNlcXVlbmNlcyB1c2luZyB3aWxkY2FyZHMgKyAyLWNhcmQgc3VpdGVkIGNvbm5lY3RvcnMgKGdhcCAwIG9yIDEpXG4gIGNvbnN0IGV4dHJhY3RJbXB1cmVTZXF1ZW5jZXMgPSAoKSA9PiB7XG4gICAgbGV0IG1hZGVPbmUgPSB0cnVlO1xuICAgIHdoaWxlIChtYWRlT25lKSB7XG4gICAgICBtYWRlT25lID0gZmFsc2U7XG4gICAgICBjb25zdCB3aWxkcyA9IGdldFdpbGRzKCk7XG4gICAgICBpZiAod2lsZHMubGVuZ3RoID09PSAwKSBicmVhaztcblxuICAgICAgbGV0IGJlc3RDYW5kaWRhdGU6IHsgY2FyZHM6IENhcmRbXTsgc2NvcmU6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG5cbiAgICAgIGZvciAoY29uc3Qgc3VpdCBvZiBTVUlUUykge1xuICAgICAgICBjb25zdCBzdWl0ZWQgPSBnZXROYXR1cmFscygpXG4gICAgICAgICAgLmZpbHRlcigoYykgPT4gYy5zdWl0ID09PSBzdWl0KVxuICAgICAgICAgIC5zb3J0KChhLCBiKSA9PiBhLnJhbmsgLSBiLnJhbmspO1xuICAgICAgICBpZiAoc3VpdGVkLmxlbmd0aCA8IDIpIGNvbnRpbnVlO1xuXG4gICAgICAgIC8vIERlZHVwbGljYXRlIGJ5IHJhbmsgZm9yIGNhbmRpZGF0ZSBidWlsZGluZ1xuICAgICAgICBjb25zdCB1bmlxdWVCeVJhbms6IENhcmRbXSA9IFtdO1xuICAgICAgICBjb25zdCBzZWVuID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgICAgIGZvciAoY29uc3QgYyBvZiBzdWl0ZWQpIHtcbiAgICAgICAgICBpZiAoIXNlZW4uaGFzKGMucmFuaykpIHtcbiAgICAgICAgICAgIHNlZW4uYWRkKGMucmFuayk7XG4gICAgICAgICAgICB1bmlxdWVCeVJhbmsucHVzaChjKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBhZGphY2VudCBwYWlycyB3aXRoIGdhcCAwIChlLmcuIDUtNikgb3IgZ2FwIDEgKGUuZy4gNS03KVxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHVuaXF1ZUJ5UmFuay5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGZvciAobGV0IGogPSBpICsgMTsgaiA8IHVuaXF1ZUJ5UmFuay5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgY29uc3QgYSA9IHVuaXF1ZUJ5UmFua1tpXTtcbiAgICAgICAgICAgIGNvbnN0IGIgPSB1bmlxdWVCeVJhbmtbal07XG4gICAgICAgICAgICBjb25zdCBkaWZmID0gYi5yYW5rIC0gYS5yYW5rO1xuICAgICAgICAgICAgaWYgKGRpZmYgPT09IDEgfHwgZGlmZiA9PT0gMikge1xuICAgICAgICAgICAgICBjb25zdCBjYW5kID0gW2EsIGIsIHdpbGRzWzBdXTtcbiAgICAgICAgICAgICAgaWYgKGlzSW1wdXJlU2VxdWVuY2UoY2FuZCwgd2lsZFJhbmspKSB7XG4gICAgICAgICAgICAgICAgY29uc3QgcHRzID0gY2FyZFBvaW50VmFsdWUoYSwgd2lsZFJhbmspICsgY2FyZFBvaW50VmFsdWUoYiwgd2lsZFJhbmspO1xuICAgICAgICAgICAgICAgIGlmICghYmVzdENhbmRpZGF0ZSB8fCBwdHMgPiBiZXN0Q2FuZGlkYXRlLnNjb3JlKSB7XG4gICAgICAgICAgICAgICAgICBiZXN0Q2FuZGlkYXRlID0geyBjYXJkczogY2FuZCwgc2NvcmU6IHB0cyB9O1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEFsc28gY2hlY2sgQWNlLWhpZ2ggcGFpcnMgKFEtQSwgSy1BKVxuICAgICAgICBjb25zdCBhY2UgPSB1bmlxdWVCeVJhbmsuZmluZCgoYykgPT4gYy5yYW5rID09PSAxKTtcbiAgICAgICAgaWYgKGFjZSkge1xuICAgICAgICAgIGNvbnN0IHF1ZWVuID0gdW5pcXVlQnlSYW5rLmZpbmQoKGMpID0+IGMucmFuayA9PT0gMTIpO1xuICAgICAgICAgIGNvbnN0IGtpbmcgPSB1bmlxdWVCeVJhbmsuZmluZCgoYykgPT4gYy5yYW5rID09PSAxMyk7XG4gICAgICAgICAgZm9yIChjb25zdCBoaSBvZiBba2luZywgcXVlZW5dKSB7XG4gICAgICAgICAgICBpZiAoaGkpIHtcbiAgICAgICAgICAgICAgY29uc3QgY2FuZCA9IFtoaSwgYWNlLCB3aWxkc1swXV07XG4gICAgICAgICAgICAgIGlmIChpc0ltcHVyZVNlcXVlbmNlKGNhbmQsIHdpbGRSYW5rKSkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHB0cyA9IDIwO1xuICAgICAgICAgICAgICAgIGlmICghYmVzdENhbmRpZGF0ZSB8fCBwdHMgPiBiZXN0Q2FuZGlkYXRlLnNjb3JlKSB7XG4gICAgICAgICAgICAgICAgICBiZXN0Q2FuZGlkYXRlID0geyBjYXJkczogY2FuZCwgc2NvcmU6IHB0cyB9O1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoYmVzdENhbmRpZGF0ZSkge1xuICAgICAgICBtZWxkcy5wdXNoKGJlc3RDYW5kaWRhdGUuY2FyZHMpO1xuICAgICAgICByZW1vdmVDYXJkcyhiZXN0Q2FuZGlkYXRlLmNhcmRzKTtcbiAgICAgICAgbWFkZU9uZSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8vIFN0ZXAgNDogRm9ybSBTZXRzIHVzaW5nIHdpbGRjYXJkcyArIHBhaXJzIG9mIHNhbWUgcmFuayBpbiBkaWZmZXJlbnQgc3VpdHNcbiAgY29uc3QgZXh0cmFjdEltcHVyZVNldHMgPSAoKSA9PiB7XG4gICAgbGV0IG1hZGVPbmUgPSB0cnVlO1xuICAgIHdoaWxlIChtYWRlT25lKSB7XG4gICAgICBtYWRlT25lID0gZmFsc2U7XG4gICAgICBjb25zdCB3aWxkcyA9IGdldFdpbGRzKCk7XG4gICAgICBpZiAod2lsZHMubGVuZ3RoID09PSAwKSBicmVhaztcblxuICAgICAgY29uc3QgYnlSYW5rID0gbmV3IE1hcDxudW1iZXIsIENhcmRbXT4oKTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiBnZXROYXR1cmFscygpKSB7XG4gICAgICAgIGNvbnN0IGFyciA9IGJ5UmFuay5nZXQoYy5yYW5rKSA/PyBbXTtcbiAgICAgICAgYXJyLnB1c2goYyk7XG4gICAgICAgIGJ5UmFuay5zZXQoYy5yYW5rLCBhcnIpO1xuICAgICAgfVxuXG4gICAgICBsZXQgYmVzdFBhaXI6IHsgY2FyZHM6IENhcmRbXTsgc2NvcmU6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gICAgICBmb3IgKGNvbnN0IFtyLCBsaXN0XSBvZiBieVJhbmsuZW50cmllcygpKSB7XG4gICAgICAgIGNvbnN0IHVuaXF1ZVN1aXQ6IENhcmRbXSA9IFtdO1xuICAgICAgICBjb25zdCB1c2VkID0gbmV3IFNldDxTdWl0PigpO1xuICAgICAgICBmb3IgKGNvbnN0IGMgb2YgbGlzdCkge1xuICAgICAgICAgIGlmICghdXNlZC5oYXMoYy5zdWl0KSkge1xuICAgICAgICAgICAgdXNlZC5hZGQoYy5zdWl0KTtcbiAgICAgICAgICAgIHVuaXF1ZVN1aXQucHVzaChjKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHVuaXF1ZVN1aXQubGVuZ3RoID49IDIpIHtcbiAgICAgICAgICBjb25zdCBwdHMgPSBjYXJkUG9pbnRWYWx1ZSh1bmlxdWVTdWl0WzBdLCB3aWxkUmFuaykgKiAyO1xuICAgICAgICAgIGlmICghYmVzdFBhaXIgfHwgcHRzID4gYmVzdFBhaXIuc2NvcmUpIHtcbiAgICAgICAgICAgIGJlc3RQYWlyID0ge1xuICAgICAgICAgICAgICBjYXJkczogW3VuaXF1ZVN1aXRbMF0sIHVuaXF1ZVN1aXRbMV0sIHdpbGRzWzBdXSxcbiAgICAgICAgICAgICAgc2NvcmU6IHB0cyArIChyID09PSAxID8gMSA6IDApLFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGJlc3RQYWlyKSB7XG4gICAgICAgIG1lbGRzLnB1c2goYmVzdFBhaXIuY2FyZHMpO1xuICAgICAgICByZW1vdmVDYXJkcyhiZXN0UGFpci5jYXJkcyk7XG4gICAgICAgIG1hZGVPbmUgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvLyBQcmlvcml0eSBvcmRlcjogaWYgd2UgZG9uJ3QgaGF2ZSAyIHNlcXVlbmNlcyB5ZXQsIGJ1aWxkIGltcHVyZSBzZXF1ZW5jZXMgYmVmb3JlIG5hdHVyYWwgc2V0c1xuICBjb25zdCBjb3VudFNlcXMgPSAoKSA9PlxuICAgIG1lbGRzLmZpbHRlcihcbiAgICAgIChtKSA9PiBpc1B1cmVTZXF1ZW5jZShtKSB8fCBpc0ltcHVyZVNlcXVlbmNlKG0sIHdpbGRSYW5rKVxuICAgICkubGVuZ3RoO1xuXG4gIGlmIChjb3VudFNlcXMoKSA8IDIpIHtcbiAgICBleHRyYWN0SW1wdXJlU2VxdWVuY2VzKCk7XG4gICAgZXh0cmFjdE5hdHVyYWxTZXRzKCk7XG4gICAgZXh0cmFjdEltcHVyZVNldHMoKTtcbiAgfSBlbHNlIHtcbiAgICBleHRyYWN0TmF0dXJhbFNldHMoKTtcbiAgICBleHRyYWN0SW1wdXJlU2VxdWVuY2VzKCk7XG4gICAgZXh0cmFjdEltcHVyZVNldHMoKTtcbiAgfVxuXG4gIC8vIFN0ZXAgNTogQW55IGxlZnRvdmVyIHdpbGRjYXJkczogYXR0YWNoIHRvIGV4aXN0aW5nIG1lbGRzIChwcmVmZXJyaW5nIGltcHVyZSBzZXFzL3NldHMgPCA0IG9yIHB1cmUgc2VxcyAtPiB3YWl0LCBkb24ndCBzcG9pbCB0aGUgT05MWSBwdXJlIHNlcXVlbmNlISlcbiAgY29uc3QgbGVmdG92ZXJXaWxkcyA9IGdldFdpbGRzKCk7XG4gIGZvciAoY29uc3QgdyBvZiBsZWZ0b3ZlcldpbGRzKSB7XG4gICAgLy8gVHJ5IGF0dGFjaGluZyB0byBhbiBleGlzdGluZyBpbXB1cmUgc2VxdWVuY2UgZmlyc3RcbiAgICBsZXQgYXR0YWNoZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWVsZHMpIHtcbiAgICAgIGlmIChcbiAgICAgICAgIWlzUHVyZVNlcXVlbmNlKG0pICYmXG4gICAgICAgIGlzSW1wdXJlU2VxdWVuY2UobSwgd2lsZFJhbmspICYmXG4gICAgICAgIG0ubGVuZ3RoIDwgMTNcbiAgICAgICkge1xuICAgICAgICBtLnB1c2godyk7XG4gICAgICAgIHJlbW92ZUNhcmRzKFt3XSk7XG4gICAgICAgIGF0dGFjaGVkID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdHRhY2hlZCkgY29udGludWU7XG4gICAgLy8gVHJ5IGF0dGFjaGluZyB0byBhIDMtY2FyZCBzZXRcbiAgICBmb3IgKGNvbnN0IG0gb2YgbWVsZHMpIHtcbiAgICAgIGlmIChpc1NldChtLCB3aWxkUmFuaykgJiYgbS5sZW5ndGggPT09IDMpIHtcbiAgICAgICAgbS5wdXNoKHcpO1xuICAgICAgICByZW1vdmVDYXJkcyhbd10pO1xuICAgICAgICBhdHRhY2hlZCA9IHRydWU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIElmIDIrIGxlZnRvdmVyIHdpbGRzICsgMSBoaWdoIG5hdHVyYWwgY2FyZCByZW1haW4sIGZvcm0gYW4gaW1wdXJlIHNlcXVlbmNlIVxuICB3aGlsZSAoZ2V0V2lsZHMoKS5sZW5ndGggPj0gMiAmJiBnZXROYXR1cmFscygpLmxlbmd0aCA+PSAxKSB7XG4gICAgY29uc3QgdyA9IGdldFdpbGRzKCk7XG4gICAgY29uc3QgbmF0cyA9IGdldE5hdHVyYWxzKCkuc29ydChcbiAgICAgIChhLCBiKSA9PiBjYXJkUG9pbnRWYWx1ZShiLCB3aWxkUmFuaykgLSBjYXJkUG9pbnRWYWx1ZShhLCB3aWxkUmFuaylcbiAgICApO1xuICAgIGNvbnN0IGNhbmQgPSBbbmF0c1swXSwgd1swXSwgd1sxXV07XG4gICAgbWVsZHMucHVzaChjYW5kKTtcbiAgICByZW1vdmVDYXJkcyhjYW5kKTtcbiAgfVxuXG4gIC8vIElmIDMrIGxlZnRvdmVyIHdpbGRzIHJlbWFpbiwgZ3JvdXAgdGhlbSBhcyBhbiBpbXB1cmUgc2VxdWVuY2VcbiAgaWYgKGdldFdpbGRzKCkubGVuZ3RoID49IDMpIHtcbiAgICBjb25zdCB3ID0gZ2V0V2lsZHMoKTtcbiAgICBtZWxkcy5wdXNoKHcpO1xuICAgIHJlbW92ZUNhcmRzKHcpO1xuICB9XG5cbiAgLy8gU29ydCBjYXJkcyBjbGVhbmx5IHdpdGhpbiBlYWNoIG1lbGQgKGtlZXBpbmcgQWNlIGF0IHJpZ2h0IGVuZCBmb3IgQWNlLWhpZ2ggc2VxdWVuY2VzIGxpa2UgUS1LLUEpXG4gIGNvbnN0IHNvcnRlZE1lbGRzID0gbWVsZHMubWFwKChtKSA9PiB7XG4gICAgY29uc3QgaGFzQWNlID0gbS5zb21lKChjKSA9PiAhYy5pc1ByaW50ZWRKb2tlciAmJiBjLnJhbmsgPT09IDEpO1xuICAgIGNvbnN0IGhhc0tpbmdPclF1ZWVuID0gbS5zb21lKFxuICAgICAgKGMpID0+ICFjLmlzUHJpbnRlZEpva2VyICYmIChjLnJhbmsgPT09IDEyIHx8IGMucmFuayA9PT0gMTMpXG4gICAgKTtcbiAgICBjb25zdCBoYXNUd28gPSBtLnNvbWUoKGMpID0+ICFjLmlzUHJpbnRlZEpva2VyICYmIGMucmFuayA9PT0gMik7XG4gICAgaWYgKGhhc0FjZSAmJiBoYXNLaW5nT3JRdWVlbiAmJiAhaGFzVHdvKSB7XG4gICAgICByZXR1cm4gWy4uLm1dLnNvcnQoKGEsIGIpID0+IHtcbiAgICAgICAgaWYgKGEuaXNQcmludGVkSm9rZXIgIT09IGIuaXNQcmludGVkSm9rZXIpIHJldHVybiBhLmlzUHJpbnRlZEpva2VyID8gMSA6IC0xO1xuICAgICAgICBjb25zdCByYSA9IGEucmFuayA9PT0gMSA/IDE0IDogYS5yYW5rO1xuICAgICAgICBjb25zdCByYiA9IGIucmFuayA9PT0gMSA/IDE0IDogYi5yYW5rO1xuICAgICAgICByZXR1cm4gcmEgLSByYjtcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gc29ydENhcmRzQnlTdWl0KG0pO1xuICB9KTtcblxuICAvLyBPcmRlciBtZWxkczogUHVyZSBTZXEgLT4gSW1wdXJlIFNlcSAtPiBTZXRcbiAgY29uc3QgdHlwZVByaW9yaXR5OiBSZWNvcmQ8TWVsZFR5cGUsIG51bWJlcj4gPSB7XG4gICAgcHVyZV9zZXE6IDAsXG4gICAgaW1wdXJlX3NlcTogMSxcbiAgICBzZXQ6IDIsXG4gICAgaW52YWxpZDogMyxcbiAgfTtcbiAgc29ydGVkTWVsZHMuc29ydChcbiAgICAoYSwgYikgPT5cbiAgICAgIHR5cGVQcmlvcml0eVtjbGFzc2lmeUdyb3VwKGEsIHdpbGRSYW5rKS50eXBlXSAtXG4gICAgICB0eXBlUHJpb3JpdHlbY2xhc3NpZnlHcm91cChiLCB3aWxkUmFuaykudHlwZV1cbiAgKTtcblxuICAvLyBSZW1haW5pbmcgZGVhZHdvb2Qgc29ydGVkIGJ5IHN1aXRcbiAgY29uc3QgZGVhZHdvb2QgPSBzb3J0Q2FyZHNCeVN1aXQocG9vbCk7XG4gIGNvbnN0IGFsbEdyb3VwcyA9IGRlYWR3b29kLmxlbmd0aCA+IDAgPyBbLi4uc29ydGVkTWVsZHMsIGRlYWR3b29kXSA6IHNvcnRlZE1lbGRzO1xuICBjb25zdCBmbGF0SGFuZCA9IGFsbEdyb3Vwcy5mbGF0KCk7XG4gIGNvbnN0IGdyb3VwU2l6ZXMgPSBhbGxHcm91cHMubWFwKChnKSA9PiBnLmxlbmd0aCk7XG4gIGNvbnN0IGV2YWx1YXRpb24gPSBldmFsdWF0ZUdyb3VwZWRIYW5kKGZsYXRIYW5kLCBncm91cFNpemVzLCB3aWxkUmFuayk7XG5cbiAgcmV0dXJuIHsgaGFuZDogZmxhdEhhbmQsIGdyb3VwU2l6ZXMsIGV2YWx1YXRpb24gfTtcbn1cblxuLyoqXG4gKiBHaXZlbiBhIDIyLWNhcmQgaGFuZCAoYWZ0ZXIgZHJhd2luZyksIGNoZWNrcyBpZiBkaXNjYXJkaW5nIDEgY2FyZCBwcm9kdWNlc1xuICogYSB2YWxpZCAyMS1jYXJkIGRlY2xhcmF0aW9uLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZmluZEJlc3REZWNsYXJhdGlvbkRpc2NhcmQoXG4gIGNhcmRzMjI6IENhcmRbXSxcbiAgd2lsZFJhbms6IFJhbmtcbik6IHsgZGlzY2FyZENhcmQ6IENhcmQ7IGhhbmQ6IENhcmRbXTsgZ3JvdXBTaXplczogbnVtYmVyW107IGV2YWx1YXRpb246IEhhbmRFdmFsdWF0aW9uIH0gfCBudWxsIHtcbiAgaWYgKGNhcmRzMjIubGVuZ3RoICE9PSAyMikgcmV0dXJuIG51bGw7XG5cbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjYXJkczIyLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgY2FuZGlkYXRlRGlzY2FyZCA9IGNhcmRzMjJbaV07XG4gICAgY29uc3QgcmVtYWluaW5nID0gY2FyZHMyMi5maWx0ZXIoKF8sIGlkeCkgPT4gaWR4ICE9PSBpKTtcbiAgICBjb25zdCBncm91cGVkID0gYXV0b0dyb3VwSGFuZChyZW1haW5pbmcsIHdpbGRSYW5rKTtcbiAgICBpZiAoZ3JvdXBlZC5ldmFsdWF0aW9uLmlzVmFsaWREZWNsYXJhdGlvbikge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZGlzY2FyZENhcmQ6IGNhbmRpZGF0ZURpc2NhcmQsXG4gICAgICAgIGhhbmQ6IGdyb3VwZWQuaGFuZCxcbiAgICAgICAgZ3JvdXBTaXplczogZ3JvdXBlZC5ncm91cFNpemVzLFxuICAgICAgICBldmFsdWF0aW9uOiBncm91cGVkLmV2YWx1YXRpb24sXG4gICAgICB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuLyoqXG4gKiBTY2FucyBhIGhhbmQgaW4gaXRzIGN1cnJlbnQgZGlzcGxheSBvcmRlciB0byBmaW5kIGNvbnRpZ3VvdXMgdmFsaWQgbWVsZHNcbiAqIChwdXJlIHNlcXVlbmNlcywgaW1wdXJlIHNlcXVlbmNlcywgb3Igc2V0cykgYW5kIHJldHVybnMgYm90aCB0aGUgc2V0IG9mXG4gKiBtZWxkZWQgY2FyZCBJRHMgYW5kIHRoZSBoYW5kIGluZGljZXMgYWZ0ZXIgd2hpY2ggYSBzdWJ0bGUgdmlzdWFsIGdyb3VwIGdhcFxuICogc2hvdWxkIGJlIGRyYXduLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZmluZENvbnRpZ3VvdXNNZWxkcyhcbiAgaGFuZDogQ2FyZFtdLFxuICB3aWxkUmFuazogUmFua1xuKTogeyBtZWxkZWRJZHM6IFNldDxudW1iZXI+OyBicmVha0FmdGVySW5kaWNlczogU2V0PG51bWJlcj4gfSB7XG4gIGNvbnN0IG1lbGRlZElkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBjb25zdCBicmVha0FmdGVySW5kaWNlcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICBjb25zdCBuID0gaGFuZC5sZW5ndGg7XG4gIGxldCBpID0gMDtcblxuICB3aGlsZSAoaSA8IG4pIHtcbiAgICBsZXQgYmVzdEVuZCA9IC0xO1xuICAgIC8vIFRyeSBsb25nZXN0IGNvbnRpZ3VvdXMgdmFsaWQgbWVsZCBzdGFydGluZyBhdCBpIChsZW5ndGggMy4uNilcbiAgICBjb25zdCBtYXhMZW4gPSBNYXRoLm1pbig2LCBuIC0gaSk7XG4gICAgZm9yIChsZXQgbGVuID0gbWF4TGVuOyBsZW4gPj0gMzsgbGVuLS0pIHtcbiAgICAgIGNvbnN0IHNsaWNlID0gaGFuZC5zbGljZShpLCBpICsgbGVuKTtcbiAgICAgIGlmIChcbiAgICAgICAgaXNQdXJlU2VxdWVuY2Uoc2xpY2UpIHx8XG4gICAgICAgIGlzSW1wdXJlU2VxdWVuY2Uoc2xpY2UsIHdpbGRSYW5rKSB8fFxuICAgICAgICBpc1NldChzbGljZSwgd2lsZFJhbmspXG4gICAgICApIHtcbiAgICAgICAgYmVzdEVuZCA9IGkgKyBsZW4gLSAxO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYmVzdEVuZCA+PSAwKSB7XG4gICAgICBmb3IgKGxldCBrID0gaTsgayA8PSBiZXN0RW5kOyBrKyspIHtcbiAgICAgICAgbWVsZGVkSWRzLmFkZChoYW5kW2tdLmlkKTtcbiAgICAgIH1cbiAgICAgIGlmIChpID4gMCkgYnJlYWtBZnRlckluZGljZXMuYWRkKGkgLSAxKTtcbiAgICAgIGlmIChiZXN0RW5kIDwgbiAtIDEpIGJyZWFrQWZ0ZXJJbmRpY2VzLmFkZChiZXN0RW5kKTtcbiAgICAgIGkgPSBiZXN0RW5kICsgMTtcbiAgICB9IGVsc2Uge1xuICAgICAgaSsrO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7IG1lbGRlZElkcywgYnJlYWtBZnRlckluZGljZXMgfTtcbn1cblxuLyoqXG4gKiBPcmdhbml6ZXMgYSBmcmVzaGx5IGRlYWx0IGhhbmQgYXQgcm91bmQgc3RhcnQ6XG4gKiAxKSBWYWxpZCBwdXJlIHNlcXVlbmNlcyAoMysgY29uc2VjdXRpdmUgY2FyZHMgb2YgdGhlIHNhbWUgc3VpdCkgaW4gc2VwYXJhdGUgZ3JvdXBzXG4gKiAyKSBKb2tlcnMgKHByaW50ZWQgSm9rZXJzIGFuZCByZW1haW5pbmcgd2lsZC1yYW5rIGNhcmRzKSBpbiB0aGVpciBvd24gZ3JvdXBcbiAqIDMpIFJlbWFpbmluZyB1bmdyb3VwZWQgY2FyZHMgc29ydGVkIGJ5IHN1aXRcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdyb3VwSW5pdGlhbFNlcXVlbmNlc0FuZEpva2VycyhcbiAgY2FyZHM6IENhcmRbXSxcbiAgd2lsZFJhbms6IFJhbmtcbik6IHsgaGFuZDogQ2FyZFtdOyBncm91cFNpemVzOiBudW1iZXJbXTsgaGFzR3JvdXBzOiBib29sZWFuIH0ge1xuICBjb25zdCBwb29sID0gWy4uLmNhcmRzXTtcbiAgY29uc3Qgc2VxdWVuY2VHcm91cHM6IENhcmRbXVtdID0gW107XG5cbiAgY29uc3QgcmVtb3ZlQ2FyZHMgPSAodG9SZW1vdmU6IENhcmRbXSkgPT4ge1xuICAgIGNvbnN0IGlkcyA9IG5ldyBTZXQodG9SZW1vdmUubWFwKChjKSA9PiBjLmlkKSk7XG4gICAgZm9yIChsZXQgaSA9IHBvb2wubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGlmIChpZHMuaGFzKHBvb2xbaV0uaWQpKSBwb29sLnNwbGljZShpLCAxKTtcbiAgICB9XG4gIH07XG5cbiAgbGV0IGZvdW5kID0gdHJ1ZTtcbiAgd2hpbGUgKGZvdW5kKSB7XG4gICAgZm91bmQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IHN1aXQgb2YgU1VJVFMpIHtcbiAgICAgIGNvbnN0IHN1aXRlZCA9IHBvb2xcbiAgICAgICAgLmZpbHRlcigoYykgPT4gIWMuaXNQcmludGVkSm9rZXIgJiYgYy5zdWl0ID09PSBzdWl0KVxuICAgICAgICAuc29ydCgoYSwgYikgPT4gYS5yYW5rIC0gYi5yYW5rKTtcbiAgICAgIGlmIChzdWl0ZWQubGVuZ3RoIDwgMykgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGJ5UmFuayA9IG5ldyBNYXA8bnVtYmVyLCBDYXJkW10+KCk7XG4gICAgICBmb3IgKGNvbnN0IGMgb2Ygc3VpdGVkKSB7XG4gICAgICAgIGNvbnN0IGxpc3QgPSBieVJhbmsuZ2V0KGMucmFuaykgPz8gW107XG4gICAgICAgIGxpc3QucHVzaChjKTtcbiAgICAgICAgYnlSYW5rLnNldChjLnJhbmssIGxpc3QpO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBRLUstQSAoQWNlLWhpZ2gpIHdoZW4gQWNlIGlzbid0IG5lZWRlZCBmb3IgQS0yLTNcbiAgICAgIGlmIChcbiAgICAgICAgYnlSYW5rLmhhcygxMikgJiZcbiAgICAgICAgYnlSYW5rLmhhcygxMykgJiZcbiAgICAgICAgYnlSYW5rLmhhcygxKSAmJlxuICAgICAgICAhKGJ5UmFuay5oYXMoMikgJiYgYnlSYW5rLmhhcygzKSlcbiAgICAgICkge1xuICAgICAgICBjb25zdCBydW46IENhcmRbXSA9IFtdO1xuICAgICAgICBsZXQgciA9IDEyO1xuICAgICAgICB3aGlsZSAociA+PSAyICYmIGJ5UmFuay5oYXMociAtIDEpKSByLS07XG4gICAgICAgIGZvciAobGV0IGsgPSByOyBrIDw9IDEzOyBrKyspIHtcbiAgICAgICAgICBydW4ucHVzaChieVJhbmsuZ2V0KGspIVswXSk7XG4gICAgICAgIH1cbiAgICAgICAgcnVuLnB1c2goYnlSYW5rLmdldCgxKSFbMF0pO1xuICAgICAgICBpZiAocnVuLmxlbmd0aCA+PSA2KSB7XG4gICAgICAgICAgc2VxdWVuY2VHcm91cHMucHVzaChydW4uc2xpY2UoMCwgMyksIHJ1bi5zbGljZSgzKSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VxdWVuY2VHcm91cHMucHVzaChydW4pO1xuICAgICAgICB9XG4gICAgICAgIHJlbW92ZUNhcmRzKHJ1bik7XG4gICAgICAgIGZvdW5kID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG5cbiAgICAgIC8vIFN0YW5kYXJkIGFzY2VuZGluZyBydW5zIDEuLjEzXG4gICAgICBsZXQgYmVzdFJ1bjogQ2FyZFtdID0gW107XG4gICAgICBmb3IgKGxldCBzdGFydCA9IDE7IHN0YXJ0IDw9IDExOyBzdGFydCsrKSB7XG4gICAgICAgIGlmICghYnlSYW5rLmhhcyhzdGFydCkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBydW46IENhcmRbXSA9IFtdO1xuICAgICAgICBsZXQgciA9IHN0YXJ0O1xuICAgICAgICB3aGlsZSAociA8PSAxMyAmJiBieVJhbmsuaGFzKHIpKSB7XG4gICAgICAgICAgcnVuLnB1c2goYnlSYW5rLmdldChyKSFbMF0pO1xuICAgICAgICAgIHIrKztcbiAgICAgICAgfVxuICAgICAgICBpZiAocnVuLmxlbmd0aCA+PSAzICYmIHJ1bi5sZW5ndGggPiBiZXN0UnVuLmxlbmd0aCkge1xuICAgICAgICAgIGJlc3RSdW4gPSBydW47XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGJlc3RSdW4ubGVuZ3RoID49IDMpIHtcbiAgICAgICAgaWYgKGJlc3RSdW4ubGVuZ3RoID49IDYpIHtcbiAgICAgICAgICBzZXF1ZW5jZUdyb3Vwcy5wdXNoKGJlc3RSdW4uc2xpY2UoMCwgMyksIGJlc3RSdW4uc2xpY2UoMykpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlcXVlbmNlR3JvdXBzLnB1c2goYmVzdFJ1bik7XG4gICAgICAgIH1cbiAgICAgICAgcmVtb3ZlQ2FyZHMoYmVzdFJ1bik7XG4gICAgICAgIGZvdW5kID0gdHJ1ZTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gQ29sbGVjdCBhbGwgcmVtYWluaW5nIGpva2VycyAocHJpbnRlZCBKb2tlcnMgKyB3aWxkLXJhbmsgY2FyZHMpIGludG8gdGhlaXIgb3duIGdyb3VwXG4gIGNvbnN0IGpva2VycyA9IHNvcnRDYXJkc0J5U3VpdChwb29sLmZpbHRlcigoYykgPT4gaXNXaWxkQ2FyZChjLCB3aWxkUmFuaykpKTtcbiAgaWYgKGpva2Vycy5sZW5ndGggPiAwKSB7XG4gICAgcmVtb3ZlQ2FyZHMoam9rZXJzKTtcbiAgfVxuXG4gIC8vIFJlbWFpbmluZyB1bmdyb3VwZWQgY2FyZHMgc29ydGVkIGNsZWFubHkgYnkgc3VpdFxuICBjb25zdCB1bmdyb3VwZWQgPSBzb3J0Q2FyZHNCeVN1aXQocG9vbCk7XG5cbiAgY29uc3QgYWxsR3JvdXBzOiBDYXJkW11bXSA9IFsuLi5zZXF1ZW5jZUdyb3Vwc107XG4gIGlmIChqb2tlcnMubGVuZ3RoID4gMCkge1xuICAgIGFsbEdyb3Vwcy5wdXNoKGpva2Vycyk7XG4gIH1cbiAgaWYgKHVuZ3JvdXBlZC5sZW5ndGggPiAwKSB7XG4gICAgYWxsR3JvdXBzLnB1c2godW5ncm91cGVkKTtcbiAgfVxuXG4gIGNvbnN0IGZsYXRIYW5kID0gYWxsR3JvdXBzLmZsYXQoKTtcbiAgY29uc3QgZ3JvdXBTaXplcyA9IGFsbEdyb3Vwcy5tYXAoKGcpID0+IGcubGVuZ3RoKTtcbiAgY29uc3QgaGFzR3JvdXBzID0gc2VxdWVuY2VHcm91cHMubGVuZ3RoID4gMCB8fCBqb2tlcnMubGVuZ3RoID4gMDtcblxuICByZXR1cm4geyBoYW5kOiBmbGF0SGFuZCwgZ3JvdXBTaXplcywgaGFzR3JvdXBzIH07XG59XG5cbi8qKlxuICogU29ydHMgY2FyZHMgbmVhdGx5IGluc2lkZSBhIG1lbGQgb3IgZ3JvdXAgKGtlZXBpbmcgQWNlIGF0IHRoZSByaWdodCBlbmQgZm9yXG4gKiBBY2UtaGlnaCBzZXF1ZW5jZXMgbGlrZSBRLUstQSwgYW5kIHBsYWNpbmcgd2lsZGNhcmRzIGNsZWFubHkpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc29ydENhcmRzRm9yTWVsZChjYXJkczogQ2FyZFtdKTogQ2FyZFtdIHtcbiAgY29uc3QgaGFzQWNlID0gY2FyZHMuc29tZSgoYykgPT4gIWMuaXNQcmludGVkSm9rZXIgJiYgYy5yYW5rID09PSAxKTtcbiAgY29uc3QgaGFzS2luZ09yUXVlZW4gPSBjYXJkcy5zb21lKFxuICAgIChjKSA9PiAhYy5pc1ByaW50ZWRKb2tlciAmJiAoYy5yYW5rID09PSAxMiB8fCBjLnJhbmsgPT09IDEzKVxuICApO1xuICBjb25zdCBoYXNUd28gPSBjYXJkcy5zb21lKChjKSA9PiAhYy5pc1ByaW50ZWRKb2tlciAmJiBjLnJhbmsgPT09IDIpO1xuICBpZiAoaGFzQWNlICYmIGhhc0tpbmdPclF1ZWVuICYmICFoYXNUd28pIHtcbiAgICByZXR1cm4gWy4uLmNhcmRzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgICBpZiAoYS5pc1ByaW50ZWRKb2tlciAhPT0gYi5pc1ByaW50ZWRKb2tlcikgcmV0dXJuIGEuaXNQcmludGVkSm9rZXIgPyAxIDogLTE7XG4gICAgICBjb25zdCByYSA9IGEucmFuayA9PT0gMSA/IDE0IDogYS5yYW5rO1xuICAgICAgY29uc3QgcmIgPSBiLnJhbmsgPT09IDEgPyAxNCA6IGIucmFuaztcbiAgICAgIGlmIChyYSAhPT0gcmIpIHJldHVybiByYSAtIHJiO1xuICAgICAgcmV0dXJuIGEuaWQgLSBiLmlkO1xuICAgIH0pO1xuICB9XG4gIHJldHVybiBzb3J0Q2FyZHNCeVN1aXQoY2FyZHMpO1xufVxuXG4vKipcbiAqIFNwbGl0cyBhIGhhbmQgaW50byBsb2dpY2FsIGdyb3VwcyBmb3IgZHJhZy1zbmFwIG1hdGNoaW5nLiBJZiB0aGUgcGxheWVyIG9ubHlcbiAqIGhhcyBhIHNpbmdsZSB1bnNwbGl0IGdyb3VwLCBhbHNvIHJlc3BlY3RzIGFueSBjb250aWd1b3VzIHZhbGlkIG1lbGRzIGZvdW5kXG4gKiBpbiB0aGUgY3VycmVudCBoYW5kIG9yZGVyIHNvIGNhcmRzIGNhbiBzbmFwIGludG8gdGhlbSBzZWFtbGVzc2x5LlxuICovXG5leHBvcnQgZnVuY3Rpb24gc3BsaXRHcm91cHNGb3JNYXRjaGluZyhcbiAgaGFuZDogQ2FyZFtdLFxuICBncm91cFNpemVzOiBudW1iZXJbXSxcbiAgd2lsZFJhbms6IFJhbmtcbik6IENhcmRbXVtdIHtcbiAgY29uc3Qgc2l6ZXMgPSBub3JtYWxpemVHcm91cFNpemVzKGhhbmQubGVuZ3RoLCBncm91cFNpemVzKTtcbiAgaWYgKHNpemVzLmxlbmd0aCA+IDEpIHtcbiAgICByZXR1cm4gc2xpY2VIYW5kQnlHcm91cHMoaGFuZCwgc2l6ZXMpO1xuICB9XG4gIGlmIChoYW5kLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICBjb25zdCB7IGJyZWFrQWZ0ZXJJbmRpY2VzIH0gPSBmaW5kQ29udGlndW91c01lbGRzKGhhbmQsIHdpbGRSYW5rKTtcbiAgaWYgKGJyZWFrQWZ0ZXJJbmRpY2VzLnNpemUgPT09IDApIHtcbiAgICByZXR1cm4gW2hhbmQuc2xpY2UoKV07XG4gIH1cbiAgY29uc3QgZ3JvdXBzOiBDYXJkW11bXSA9IFtdO1xuICBsZXQgc3RhcnQgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGhhbmQubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoYnJlYWtBZnRlckluZGljZXMuaGFzKGkpIHx8IGkgPT09IGhhbmQubGVuZ3RoIC0gMSkge1xuICAgICAgZ3JvdXBzLnB1c2goaGFuZC5zbGljZShzdGFydCwgaSArIDEpKTtcbiAgICAgIHN0YXJ0ID0gaSArIDE7XG4gICAgfVxuICB9XG4gIHJldHVybiBncm91cHM7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTWF0Y2hpbmdHcm91cFJlc3VsdCB7XG4gIGdyb3VwSW5kZXg6IG51bWJlcjtcbiAgbWVsZFR5cGU6IE1lbGRUeXBlO1xuICBsYWJlbDogc3RyaW5nO1xufVxuXG4vKipcbiAqIEZpbmRzIHRoZSBiZXN0IG1hdGNoaW5nIHNldCBvciBzZXF1ZW5jZSBncm91cCB0aGF0IGBjYXJkYCBjYW4gc25hcCBpbnRvLlxuICogUHJpb3JpdGl6ZXMgdGhlIGRpcmVjdGx5IGhvdmVyZWQgZ3JvdXAgaWYgdmFsaWQ7IG90aGVyd2lzZSBzZWFyY2hlcyBvdGhlclxuICogZ3JvdXBzIGZvciB0aGUgc3Ryb25nZXN0IHZhbGlkIG1lbGQgbWF0Y2ggKGF2b2lkaW5nIGF1dG8taGlqYWNraW5nIGEgcHVyZVxuICogc2VxdWVuY2Ugd2l0aCBhIHdpbGQgY2FyZCBvciBwdWxsaW5nIHJhbmRvbSBjYXJkcyBpbnRvIGFuIGFsbC13aWxkIGdyb3VwXG4gKiB1bmxlc3MgdGhlIHVzZXIgZHJvcHMgZGlyZWN0bHkgb24gdGhhdCBncm91cCkuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmaW5kTWF0Y2hpbmdHcm91cEZvckNhcmQoXG4gIGNhcmQ6IENhcmQsXG4gIGdyb3VwczogQ2FyZFtdW10sXG4gIHNvdXJjZUdyb3VwSW5kZXg6IG51bWJlcixcbiAgd2lsZFJhbms6IFJhbmssXG4gIGhvdmVyZWRHcm91cEluZGV4OiBudW1iZXJcbik6IE1hdGNoaW5nR3JvdXBSZXN1bHQgfCBudWxsIHtcbiAgY29uc3QgY2FyZElzV2lsZCA9IGlzV2lsZENhcmQoY2FyZCwgd2lsZFJhbmspO1xuXG4gIGNvbnN0IGV2YWx1YXRlVGFyZ2V0ID0gKFxuICAgIGdpOiBudW1iZXIsXG4gICAgYWxsb3dBbGxXaWxkR3JvdXA6IGJvb2xlYW4sXG4gICAgYWxsb3dEb3duZ3JhZGVQdXJlU2VxOiBib29sZWFuXG4gICk6IE1hdGNoaW5nR3JvdXBSZXN1bHQgfCBudWxsID0+IHtcbiAgICBpZiAoZ2kgPCAwIHx8IGdpID49IGdyb3Vwcy5sZW5ndGggfHwgZ2kgPT09IHNvdXJjZUdyb3VwSW5kZXgpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGdycCA9IGdyb3Vwc1tnaV07XG4gICAgaWYgKGdycC5sZW5ndGggPCAyKSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IG5hdHVyYWxDb3VudCA9IGdycC5maWx0ZXIoKGMpID0+ICFpc1dpbGRDYXJkKGMsIHdpbGRSYW5rKSkubGVuZ3RoO1xuICAgIGlmIChuYXR1cmFsQ291bnQgPT09IDAgJiYgIWFsbG93QWxsV2lsZEdyb3VwKSByZXR1cm4gbnVsbDtcblxuICAgIGNvbnN0IGNvbWJpbmVkID0gWy4uLmdycCwgY2FyZF07XG4gICAgY29uc3QgY2xzID0gY2xhc3NpZnlHcm91cChjb21iaW5lZCwgd2lsZFJhbmspO1xuICAgIGlmIChjbHMudHlwZSA9PT0gJ2ludmFsaWQnKSByZXR1cm4gbnVsbDtcblxuICAgIGlmIChcbiAgICAgICFhbGxvd0Rvd25ncmFkZVB1cmVTZXEgJiZcbiAgICAgIGNhcmRJc1dpbGQgJiZcbiAgICAgIGlzUHVyZVNlcXVlbmNlKGdycCkgJiZcbiAgICAgIGNscy50eXBlICE9PSAncHVyZV9zZXEnXG4gICAgKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgZ3JvdXBJbmRleDogZ2ksXG4gICAgICBtZWxkVHlwZTogY2xzLnR5cGUsXG4gICAgICBsYWJlbDogY2xzLmxhYmVsLFxuICAgIH07XG4gIH07XG5cbiAgLy8gMS4gRGlyZWN0IGRyb3AvaG92ZXIgb250byBhIGRpZmZlcmVudCBncm91cCB0aGF0IGZvcm1zIGEgdmFsaWQgbWVsZFxuICBpZiAoaG92ZXJlZEdyb3VwSW5kZXggPj0gMCAmJiBob3ZlcmVkR3JvdXBJbmRleCAhPT0gc291cmNlR3JvdXBJbmRleCkge1xuICAgIGNvbnN0IGRpcmVjdCA9IGV2YWx1YXRlVGFyZ2V0KGhvdmVyZWRHcm91cEluZGV4LCB0cnVlLCB0cnVlKTtcbiAgICBpZiAoZGlyZWN0KSByZXR1cm4gZGlyZWN0O1xuICB9XG5cbiAgLy8gMi4gU2VhcmNoIGFsbCBvdGhlciBncm91cHMgZm9yIHRoZSBiZXN0IHZhbGlkIG1lbGQgbWF0Y2hcbiAgbGV0IGJlc3Q6IHsgcmVzdWx0OiBNYXRjaGluZ0dyb3VwUmVzdWx0OyBzY29yZTogbnVtYmVyIH0gfCBudWxsID0gbnVsbDtcbiAgZm9yIChsZXQgZ2kgPSAwOyBnaSA8IGdyb3Vwcy5sZW5ndGg7IGdpKyspIHtcbiAgICBpZiAoZ2kgPT09IHNvdXJjZUdyb3VwSW5kZXgpIGNvbnRpbnVlO1xuICAgIGNvbnN0IHJlcyA9IGV2YWx1YXRlVGFyZ2V0KGdpLCBmYWxzZSwgZmFsc2UpO1xuICAgIGlmICghcmVzKSBjb250aW51ZTtcblxuICAgIGNvbnN0IGdycCA9IGdyb3Vwc1tnaV07XG4gICAgY29uc3Qgd2FzSW52YWxpZCA9IGNsYXNzaWZ5R3JvdXAoZ3JwLCB3aWxkUmFuaykudHlwZSA9PT0gJ2ludmFsaWQnO1xuXG4gICAgLy8gV2hlbiBkcmFnZ2luZyBhIHdpbGQgY2FyZCBlbHNld2hlcmUgKG5vdCBkcm9wcGVkIGRpcmVjdGx5IG9uIGEgZ3JvdXApLFxuICAgIC8vIG9ubHkgYXV0by1zbmFwIHRvIGEgcGFydGlhbCBncm91cCB0aGF0IGl0IGNvbXBsZXRlcyBpbnRvIGEgdmFsaWQgbWVsZC5cbiAgICBpZiAoY2FyZElzV2lsZCAmJiAhd2FzSW52YWxpZCkgY29udGludWU7XG5cbiAgICBsZXQgc2NvcmUgPVxuICAgICAgcmVzLm1lbGRUeXBlID09PSAncHVyZV9zZXEnXG4gICAgICAgID8gMzAwXG4gICAgICAgIDogcmVzLm1lbGRUeXBlID09PSAnaW1wdXJlX3NlcSdcbiAgICAgICAgICA/IDIwMFxuICAgICAgICAgIDogMTUwO1xuICAgIGlmICh3YXNJbnZhbGlkKSBzY29yZSArPSA4MDtcbiAgICBpZiAoaG92ZXJlZEdyb3VwSW5kZXggPj0gMCkge1xuICAgICAgc2NvcmUgLT0gTWF0aC5hYnMoZ2kgLSBob3ZlcmVkR3JvdXBJbmRleCkgKiAyO1xuICAgIH1cblxuICAgIGlmICghYmVzdCB8fCBzY29yZSA+IGJlc3Quc2NvcmUpIHtcbiAgICAgIGJlc3QgPSB7IHJlc3VsdDogcmVzLCBzY29yZSB9O1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiBiZXN0ID8gYmVzdC5yZXN1bHQgOiBudWxsO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERyYXduQ2FyZFBsYWNlbWVudCB7XG4gIGhhbmQ6IENhcmRbXTtcbiAgZ3JvdXBTaXplczogbnVtYmVyW107XG4gIGhhc0N1c3RvbU9yZGVyOiBib29sZWFuO1xuICBwbGFjZWRHcm91cEluZGV4OiBudW1iZXI7XG4gIHBsYWNlZEludG9NZWxkT3JKb2tlcjogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBJbnNlcnRzIGEgbmV3bHkgZHJhd24gY2FyZCBmcm9tIHRoZSB0YWJsZSAoc3RvY2sgb3IgZGlzY2FyZCkgaW50byB0aGUgbW9zdFxuICogc3VpdGFibGUgYXJlYSBvZiB0aGUgcGxheWVyJ3MgaGFuZDpcbiAqIDEpIElmIHRoZSBjYXJkIGlzIGEgSm9rZXIgKHByaW50ZWQgSm9rZXIgb3IgbWF0Y2hlcyBDdXQgSm9rZXIgd2lsZFJhbmspLFxuICogICAgYWRkcyBpdCB0byBhbiBleGlzdGluZyBKb2tlci9Kb2tlcnMgZ3JvdXAgb3IgY3JlYXRlcyBhIG5ldyBKb2tlciBncm91cFxuICogICAgcmlnaHQgYmVmb3JlIHRoZSB0cmFpbGluZyBVbmdyb3VwZWQgYXJlYS5cbiAqIDIpIElmIGl0IGV4dGVuZHMgb3IgY29tcGxldGVzIGFuIGV4aXN0aW5nIFB1cmUgU2VxdWVuY2UsIFNlcXVlbmNlLCBvclxuICogICAgVHJpcGxlL1NldCBncm91cCAodXNpbmcgdGhlIHNhbWUgZHJhZy10by1ncm91cCBtYXRjaGluZyBsb2dpYyksIGluc2VydHNcbiAqICAgIGl0IGRpcmVjdGx5IGludG8gdGhhdCBncm91cCBpbiBzb3J0ZWQgb3JkZXIuXG4gKiAzKSBPdGhlcndpc2UgcGxhY2VzIGl0IGludG8gdGhlIFVuZ3JvdXBlZCBhcmVhIHNvcnRlZCBieSBzdWl0L3JhbmsuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBpbnNlcnREcmF3bkNhcmRJbnRvSGFuZChcbiAgaGFuZDogQ2FyZFtdLFxuICBncm91cFNpemVzOiBudW1iZXJbXSxcbiAgZHJhd246IENhcmQsXG4gIHdpbGRSYW5rOiBSYW5rLFxuICBoYXNDdXN0b21PcmRlcjogYm9vbGVhblxuKTogRHJhd25DYXJkUGxhY2VtZW50IHtcbiAgaWYgKGhhbmQubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGhhbmQ6IFtkcmF3bl0sXG4gICAgICBncm91cFNpemVzOiBbMV0sXG4gICAgICBoYXNDdXN0b21PcmRlcixcbiAgICAgIHBsYWNlZEdyb3VwSW5kZXg6IDAsXG4gICAgICBwbGFjZWRJbnRvTWVsZE9ySm9rZXI6IGlzV2lsZENhcmQoZHJhd24sIHdpbGRSYW5rKSxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgZ3JvdXBzID0gc3BsaXRHcm91cHNGb3JNYXRjaGluZyhoYW5kLCBncm91cFNpemVzLCB3aWxkUmFuayk7XG4gIGNvbnN0IGlzQWxsV2lsZEdyb3VwID0gKGdycDogQ2FyZFtdKTogYm9vbGVhbiA9PlxuICAgIGdycC5sZW5ndGggPj0gMSAmJiBncnAuZXZlcnkoKGMpID0+IGlzV2lsZENhcmQoYywgd2lsZFJhbmspKTtcbiAgY29uc3QgaXNUcmFpbGluZ1VuZ3JvdXBlZCA9IChncnA6IENhcmRbXSk6IGJvb2xlYW4gPT5cbiAgICAhaXNBbGxXaWxkR3JvdXAoZ3JwKSAmJiBjbGFzc2lmeUdyb3VwKGdycCwgd2lsZFJhbmspLnR5cGUgPT09ICdpbnZhbGlkJztcblxuICAvLyAxLiBKb2tlciAvIFdpbGQgY2FyZCAtPiBleGlzdGluZyBKb2tlci9Kb2tlcnMgZ3JvdXAsIG9yIG5ldyBKb2tlciBncm91cCBiZWZvcmUgVW5ncm91cGVkXG4gIGlmIChpc1dpbGRDYXJkKGRyYXduLCB3aWxkUmFuaykpIHtcbiAgICBjb25zdCBqb2tlcklkeCA9IGdyb3Vwcy5maW5kSW5kZXgoaXNBbGxXaWxkR3JvdXApO1xuICAgIGlmIChqb2tlcklkeCA+PSAwKSB7XG4gICAgICBncm91cHNbam9rZXJJZHhdID0gc29ydENhcmRzQnlTdWl0KFsuLi5ncm91cHNbam9rZXJJZHhdLCBkcmF3bl0pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaGFuZDogZ3JvdXBzLmZsYXQoKSxcbiAgICAgICAgZ3JvdXBTaXplczogZ3JvdXBzLm1hcCgoZykgPT4gZy5sZW5ndGgpLFxuICAgICAgICBoYXNDdXN0b21PcmRlcjogdHJ1ZSxcbiAgICAgICAgcGxhY2VkR3JvdXBJbmRleDogam9rZXJJZHgsXG4gICAgICAgIHBsYWNlZEludG9NZWxkT3JKb2tlcjogdHJ1ZSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgbGFzdEdycCA9IGdyb3Vwc1tncm91cHMubGVuZ3RoIC0gMV07XG4gICAgY29uc3QgaW5zZXJ0SWR4ID1cbiAgICAgIGdyb3Vwcy5sZW5ndGggPiAwICYmIGlzVHJhaWxpbmdVbmdyb3VwZWQobGFzdEdycClcbiAgICAgICAgPyBncm91cHMubGVuZ3RoIC0gMVxuICAgICAgICA6IGdyb3Vwcy5sZW5ndGg7XG4gICAgZ3JvdXBzLnNwbGljZShpbnNlcnRJZHgsIDAsIFtkcmF3bl0pO1xuICAgIHJldHVybiB7XG4gICAgICBoYW5kOiBncm91cHMuZmxhdCgpLFxuICAgICAgZ3JvdXBTaXplczogZ3JvdXBzLm1hcCgoZykgPT4gZy5sZW5ndGgpLFxuICAgICAgaGFzQ3VzdG9tT3JkZXI6IHRydWUsXG4gICAgICBwbGFjZWRHcm91cEluZGV4OiBpbnNlcnRJZHgsXG4gICAgICBwbGFjZWRJbnRvTWVsZE9ySm9rZXI6IHRydWUsXG4gICAgfTtcbiAgfVxuXG4gIC8vIDIuIENoZWNrIGlmIHRoZSBjYXJkIGV4dGVuZHMgb3IgY29tcGxldGVzIGFuIGV4aXN0aW5nIG1lbGQgZ3JvdXBcbiAgY29uc3QgbWF0Y2ggPSBmaW5kTWF0Y2hpbmdHcm91cEZvckNhcmQoZHJhd24sIGdyb3VwcywgLTEsIHdpbGRSYW5rLCAtMSk7XG4gIGlmIChtYXRjaCkge1xuICAgIGdyb3Vwc1ttYXRjaC5ncm91cEluZGV4XSA9IHNvcnRDYXJkc0Zvck1lbGQoW1xuICAgICAgLi4uZ3JvdXBzW21hdGNoLmdyb3VwSW5kZXhdLFxuICAgICAgZHJhd24sXG4gICAgXSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGhhbmQ6IGdyb3Vwcy5mbGF0KCksXG4gICAgICBncm91cFNpemVzOiBncm91cHMubWFwKChnKSA9PiBnLmxlbmd0aCksXG4gICAgICBoYXNDdXN0b21PcmRlcjogaGFzQ3VzdG9tT3JkZXIgfHwgZ3JvdXBzLmxlbmd0aCA+IDEsXG4gICAgICBwbGFjZWRHcm91cEluZGV4OiBtYXRjaC5ncm91cEluZGV4LFxuICAgICAgcGxhY2VkSW50b01lbGRPckpva2VyOiB0cnVlLFxuICAgIH07XG4gIH1cblxuICAvLyAzLiBPdGhlcndpc2UgcGxhY2UgaW4gVW5ncm91cGVkIGFyZWEgKHNvcnRlZCBieSBzdWl0L3JhbmspXG4gIGNvbnN0IGxhc3RJZHggPSBncm91cHMubGVuZ3RoIC0gMTtcbiAgaWYgKGdyb3Vwcy5sZW5ndGggPiAwICYmIGlzVHJhaWxpbmdVbmdyb3VwZWQoZ3JvdXBzW2xhc3RJZHhdKSkge1xuICAgIGdyb3Vwc1tsYXN0SWR4XSA9IHNvcnRDYXJkc0J5U3VpdChbLi4uZ3JvdXBzW2xhc3RJZHhdLCBkcmF3bl0pO1xuICAgIHJldHVybiB7XG4gICAgICBoYW5kOiBncm91cHMuZmxhdCgpLFxuICAgICAgZ3JvdXBTaXplczogZ3JvdXBzLm1hcCgoZykgPT4gZy5sZW5ndGgpLFxuICAgICAgaGFzQ3VzdG9tT3JkZXI6IGhhc0N1c3RvbU9yZGVyIHx8IGdyb3Vwcy5sZW5ndGggPiAxLFxuICAgICAgcGxhY2VkR3JvdXBJbmRleDogbGFzdElkeCxcbiAgICAgIHBsYWNlZEludG9NZWxkT3JKb2tlcjogZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIC8vIEFsbCBleGlzdGluZyBncm91cHMgYXJlIHZhbGlkIG1lbGRzIG9yIEpva2VycyAtPiBjcmVhdGUgYSB0cmFpbGluZyBVbmdyb3VwZWQgZ3JvdXBcbiAgZ3JvdXBzLnB1c2goW2RyYXduXSk7XG4gIHJldHVybiB7XG4gICAgaGFuZDogZ3JvdXBzLmZsYXQoKSxcbiAgICBncm91cFNpemVzOiBncm91cHMubWFwKChnKSA9PiBnLmxlbmd0aCksXG4gICAgaGFzQ3VzdG9tT3JkZXI6IHRydWUsXG4gICAgcGxhY2VkR3JvdXBJbmRleDogZ3JvdXBzLmxlbmd0aCAtIDEsXG4gICAgcGxhY2VkSW50b01lbGRPckpva2VyOiBmYWxzZSxcbiAgfTtcbn1cblxuXG5cbiIsICJpbXBvcnQge1xuICBDYXJkLFxuICBIYW5kRXZhbHVhdGlvbixcbiAgUGxheWVyLFxuICBSYW5rLFxuICBUdXJuUGhhc2UsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIGNsYXNzaWZ5R3JvdXAsXG4gIGZpbmRNYXRjaGluZ0dyb3VwRm9yQ2FyZCxcbiAgaXNXaWxkQ2FyZCxcbiAgcmFua0xhYmVsLFxuICBzcGxpdEdyb3Vwc0Zvck1hdGNoaW5nLFxuICBTVUlUX1NZTUJPTCxcbn0gZnJvbSAnLi4vcnVtbXkvcnVsZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJlY3Qge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDYXJkVmlzdWFsIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJvdDogbnVtYmVyO1xuICBzY2FsZTogbnVtYmVyO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgdGFyZ2V0Um90OiBudW1iZXI7XG4gIHRhcmdldFNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbHlpbmdDYXJkIHtcbiAgY2FyZDogQ2FyZCB8IG51bGw7IC8vIG51bGwgPSBmYWNlLWRvd24gY2FyZCBiYWNrXG4gIGZyb21YOiBudW1iZXI7XG4gIGZyb21ZOiBudW1iZXI7XG4gIHRvWDogbnVtYmVyO1xuICB0b1k6IG51bWJlcjtcbiAgdDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGFibGVSZW5kZXJTdGF0ZSB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIHBsYXllcnM6IFBsYXllcltdO1xuICB2aWV3aW5nUGxheWVySW5kZXg6IG51bWJlcjtcbiAgY3VycmVudFBsYXllckluZGV4OiBudW1iZXI7XG4gIHR1cm5QaGFzZTogVHVyblBoYXNlO1xuICBzdG9ja0NvdW50OiBudW1iZXI7XG4gIGRpc2NhcmRQaWxlOiBDYXJkW107XG4gIGN1dEpva2VyQ2FyZDogQ2FyZCB8IG51bGw7XG4gIHdpbGRSYW5rOiBSYW5rO1xuICBtZWxkZWRDYXJkSWRzOiBTZXQ8bnVtYmVyPjtcbiAgc2VsZWN0ZWRDYXJkSWRzOiBTZXQ8bnVtYmVyPjtcbiAgZ3JvdXBCcmVha0FmdGVySW5kaWNlczogU2V0PG51bWJlcj47XG4gIGhhc0V4cGxpY2l0R3JvdXBzOiBib29sZWFuO1xuICBldmFsdWF0aW9uOiBIYW5kRXZhbHVhdGlvbiB8IG51bGw7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGFibGVDYWxsYmFja3Mge1xuICBvbkNsaWNrU3RvY2s6ICgpID0+IHZvaWQ7XG4gIG9uQ2xpY2tEaXNjYXJkOiAoKSA9PiB2b2lkO1xuICBvbkNsaWNrSGFuZENhcmQ6IChjYXJkSWQ6IG51bWJlciwgc2xvdFJlY3Q6IFJlY3QpID0+IHZvaWQ7XG4gIG9uUmVvcmRlckNhcmQ6IChjYXJkSWQ6IG51bWJlciwgdGFyZ2V0SW5kZXg6IG51bWJlciwgaG92ZXJlZEdyb3VwSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25DbGlja1RhYmxlRW1wdHk/OiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgSGFuZENhcmRTbG90IHtcbiAgY2FyZDogQ2FyZDtcbiAgaGFuZEluZGV4OiBudW1iZXI7XG4gIGdyb3VwSW5kZXg6IG51bWJlcjtcbiAgcm93OiAwIHwgMSB8IDI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbn1cblxudHlwZSBPcHBvbmVudFNlYXRQb3NpdGlvbiA9ICd0b3AnIHwgJ2xlZnQnIHwgJ3JpZ2h0JztcblxuaW50ZXJmYWNlIE9wcG9uZW50U2VhdExheW91dCB7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIHBvc2l0aW9uOiBPcHBvbmVudFNlYXRQb3NpdGlvbjtcbiAgY3g6IG51bWJlcjtcbiAgY3k6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRhYmxlQ2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIGNhbGxiYWNrczogVGFibGVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBmZWx0VGlsZUltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkQmFja0ltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWx0UGF0dGVybjogQ2FudmFzUGF0dGVybiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZlbHRMb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjYXJkQmFja0xvYWRlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgd2lkdGggPSAzOTA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gODQ0O1xuICBwcml2YXRlIGRwciA9IDE7XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgcHJpdmF0ZSBjYXJkVmlzdWFscyA9IG5ldyBNYXA8bnVtYmVyLCBDYXJkVmlzdWFsPigpO1xuICBwcml2YXRlIGZseWluZ0NhcmRzOiBGbHlpbmdDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlW10gPSBbXTtcblxuICBwcml2YXRlIHN0b2NrUmVjdDogUmVjdCA9IHsgeDogMCwgeTogMCwgdzogNzIsIGg6IDEwMiB9O1xuICBwcml2YXRlIGRpc2NhcmRSZWN0OiBSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiA3MiwgaDogMTAyIH07XG4gIHByaXZhdGUgaGFuZFNsb3RzOiBIYW5kQ2FyZFNsb3RbXSA9IFtdO1xuICBwcml2YXRlIGhhbmRSb3dCYXNlWXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgb3Bwb25lbnRTZWF0czogT3Bwb25lbnRTZWF0TGF5b3V0W10gPSBbXTtcbiAgcHJpdmF0ZSBzZWF0Q2VudGVyczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXTtcblxuICBwcml2YXRlIHRvcExpbmVZID0gMTIwO1xuICBwcml2YXRlIGJvdHRvbUxpbmVZID0gNzYwO1xuICBwcml2YXRlIHBvaW50c0JhZGdlQm90dG9tWSA9IDUxMDtcbiAgcHJpdmF0ZSBhY3Rpb25CYXJZID0gNDgwO1xuXG4gIC8vIEhvdmVyLCBkcmFnLXRvLWdyb3VwLCAmIHNoYWtlIGZlZWRiYWNrXG4gIHByaXZhdGUgaG92ZXJlZENhcmRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2hha2VDYXJkSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgcG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmVzc2VkQ2FyZElkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwcmVzc2VkU2xvdFJlY3Q6IFJlY3QgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBoYXNEcmFnZ2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZHJvcFRhcmdldEluZGV4ID0gLTE7XG4gIHByaXZhdGUgZHJvcFRhcmdldFJvdzogLTEgfCAwIHwgMSB8IDIgPSAtMTtcbiAgcHJpdmF0ZSBkcm9wVmlzdWFsUG9zID0gLTE7XG4gIHByaXZhdGUgZHJvcFNob3dTbG90SW5kaWNhdG9yID0gZmFsc2U7XG4gIHByaXZhdGUgZHJvcEhvdmVyZWRHcm91cEluZGV4ID0gLTE7XG4gIHByaXZhdGUgZHJvcFNuYXBHcm91cEluZGV4ID0gLTE7XG4gIHByaXZhdGUgZHJvcFNuYXBMYWJlbCA9ICcnO1xuICBwcml2YXRlIGRyb3BTbmFwSXNWYWxpZE1lbGQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcm9wSW5kaWNhdG9yWCA9IDA7XG4gIHByaXZhdGUgZHJvcEluZGljYXRvclkgPSAwO1xuICBwcml2YXRlIGRyb3BJbmRpY2F0b3JIID0gMTAwO1xuXG4gIHByaXZhdGUgc25hcHBlZENhcmRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc25hcHBlZENhcmRUaW1lciA9IDA7XG4gIHByaXZhdGUgc25hcHBlZENhcmRJc01lbGQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5kaW5nU25hcFNwYXJrbGVDYXJkSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgbGFzdFN0YXRlOiBUYWJsZVJlbmRlclN0YXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBjYWxsYmFja3M6IFRhYmxlQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgQ2FudmFzIGNvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcblxuICAgIHRoaXMuZmVsdFRpbGVJbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICB0aGlzLmZlbHRUaWxlSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuZmVsdExvYWRlZCA9IHRydWU7XG4gICAgICB0aGlzLmZlbHRQYXR0ZXJuID0gdGhpcy5jdHguY3JlYXRlUGF0dGVybih0aGlzLmZlbHRUaWxlSW1nLCAncmVwZWF0Jyk7XG4gICAgfTtcbiAgICB0aGlzLmZlbHRUaWxlSW1nLnNyYyA9ICdhc3NldHMvZmVsdF90aWxlLnBuZyc7XG5cbiAgICB0aGlzLmNhcmRCYWNrSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5jYXJkQmFja0ltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICB0aGlzLmNhcmRCYWNrTG9hZGVkID0gdHJ1ZTtcbiAgICB9O1xuICAgIHRoaXMuY2FyZEJhY2tJbWcuc3JjID0gJ2Fzc2V0cy9jYXJkX2JhY2sucG5nJztcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5iaW5kUG9pbnRlckV2ZW50cygpO1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLnBhcmVudEVsZW1lbnQ/LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMud2lkdGggPSBNYXRoLm1heCgzMjAsIE1hdGguZmxvb3IocmVjdCA/IHJlY3Qud2lkdGggOiB3aW5kb3cuaW5uZXJXaWR0aCkpO1xuICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5tYXgoMzAwLCBNYXRoLmZsb29yKHJlY3QgPyByZWN0LmhlaWdodCA6IHdpbmRvdy5pbm5lckhlaWdodCkpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5mbG9vcih0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2FyZFNoYWtlKGNhcmRJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGFrZUNhcmRJZCA9IGNhcmRJZDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjMyO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTbmFwRmVlZGJhY2soY2FyZElkOiBudW1iZXIsIGlzVmFsaWRNZWxkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zbmFwcGVkQ2FyZElkID0gY2FyZElkO1xuICAgIHRoaXMuc25hcHBlZENhcmRUaW1lciA9IDEuNDU7XG4gICAgdGhpcy5zbmFwcGVkQ2FyZElzTWVsZCA9IGlzVmFsaWRNZWxkO1xuICAgIGlmIChpc1ZhbGlkTWVsZCkge1xuICAgICAgdGhpcy5wZW5kaW5nU25hcFNwYXJrbGVDYXJkSWQgPSBjYXJkSWQ7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHByaW1lQ2FyZFZpc3VhbEZyb20oXG4gICAgY2FyZElkOiBudW1iZXIsXG4gICAgc291cmNlOiAnc3RvY2snIHwgJ2Rpc2NhcmQnXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSBzb3VyY2UgPT09ICdkaXNjYXJkJyA/IHRoaXMuZGlzY2FyZFJlY3QgOiB0aGlzLnN0b2NrUmVjdDtcbiAgICB0aGlzLmNhcmRWaXN1YWxzLnNldChjYXJkSWQsIHtcbiAgICAgIHg6IHJlY3QueCxcbiAgICAgIHk6IHJlY3QueSxcbiAgICAgIHJvdDogMCxcbiAgICAgIHNjYWxlOiAwLjkyLFxuICAgICAgdGFyZ2V0WDogcmVjdC54LFxuICAgICAgdGFyZ2V0WTogcmVjdC55LFxuICAgICAgdGFyZ2V0Um90OiAwLFxuICAgICAgdGFyZ2V0U2NhbGU6IDEuMDQsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aW9uQmFyWSgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmFjdGlvbkJhclk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2FyZFNsb3RSZWN0KGNhcmRJZDogbnVtYmVyKTogUmVjdCB8IG51bGwge1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLmhhbmRTbG90cy5maW5kKChzKSA9PiBzLmNhcmQuaWQgPT09IGNhcmRJZCk7XG4gICAgaWYgKCFzbG90KSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyB4OiBzbG90LngsIHk6IHNsb3QueSwgdzogc2xvdC53LCBoOiBzbG90LmggfTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkZsaWdodChcbiAgICBmcm9tOiAnc3RvY2snIHwgJ2Rpc2NhcmQnIHwgJ2hhbmQnIHwgeyBzZWF0SW5kZXg6IG51bWJlciB9IHwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIHRvOiAnc3RvY2snIHwgJ2Rpc2NhcmQnIHwgJ2hhbmQnIHwgeyBzZWF0SW5kZXg6IG51bWJlciB9IHwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9LFxuICAgIGNhcmQ6IENhcmQgfCBudWxsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJlc29sdmVQdCA9IChcbiAgICAgIGxvYzogJ3N0b2NrJyB8ICdkaXNjYXJkJyB8ICdoYW5kJyB8IHsgc2VhdEluZGV4OiBudW1iZXIgfSB8IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVxuICAgICk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSA9PiB7XG4gICAgICBpZiAobG9jID09PSAnc3RvY2snKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgeDogdGhpcy5zdG9ja1JlY3QueCArIHRoaXMuc3RvY2tSZWN0LncgLyAyLFxuICAgICAgICAgIHk6IHRoaXMuc3RvY2tSZWN0LnkgKyB0aGlzLnN0b2NrUmVjdC5oIC8gMixcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGlmIChsb2MgPT09ICdkaXNjYXJkJykge1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHg6IHRoaXMuZGlzY2FyZFJlY3QueCArIHRoaXMuZGlzY2FyZFJlY3QudyAvIDIsXG4gICAgICAgICAgeTogdGhpcy5kaXNjYXJkUmVjdC55ICsgdGhpcy5kaXNjYXJkUmVjdC5oIC8gMixcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIGlmIChsb2MgPT09ICdoYW5kJykge1xuICAgICAgICByZXR1cm4geyB4OiB0aGlzLndpZHRoICogMC41LCB5OiB0aGlzLmhlaWdodCAqIDAuODIgfTtcbiAgICAgIH1cbiAgICAgIGlmICgneCcgaW4gbG9jKSB7XG4gICAgICAgIHJldHVybiBsb2M7XG4gICAgICB9XG4gICAgICBjb25zdCBzZWF0ID0gdGhpcy5zZWF0Q2VudGVyc1tsb2Muc2VhdEluZGV4XTtcbiAgICAgIHJldHVybiBzZWF0ID8/IHsgeDogdGhpcy53aWR0aCAqIDAuNSwgeTogODAgfTtcbiAgICB9O1xuICAgIGNvbnN0IHAxID0gcmVzb2x2ZVB0KGZyb20pO1xuICAgIGNvbnN0IHAyID0gcmVzb2x2ZVB0KHRvKTtcbiAgICB0aGlzLmZseWluZ0NhcmRzLnB1c2goe1xuICAgICAgY2FyZCxcbiAgICAgIGZyb21YOiBwMS54LFxuICAgICAgZnJvbVk6IHAxLnksXG4gICAgICB0b1g6IHAyLngsXG4gICAgICB0b1k6IHAyLnksXG4gICAgICB0OiAwLFxuICAgICAgZHVyYXRpb246IDAuMjgsXG4gICAgICB3OiB0aGlzLnN0b2NrUmVjdC53LFxuICAgICAgaDogdGhpcy5zdG9ja1JlY3QuaCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bkNlbGVicmF0aW9uKHg/OiBudW1iZXIsIHk/OiBudW1iZXIsIGNvdW50ID0gMzQpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9IHggPz8gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHkgPz8gdGhpcy5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgY29sb3JzID0gWycjZjNkMjdhJywgJyNmZmVhYWQnLCAnIzM4ZTg5ZScsICcjZmZmZmZmJywgJyNlMGE5NDMnXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDIxMDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDgwLFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMwLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA5MCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdDtcblxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBkdCk7XG4gICAgICBpZiAodGhpcy5zaGFrZVRpbWVyID09PSAwKSB0aGlzLnNoYWtlQ2FyZElkID0gbnVsbDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zbmFwcGVkQ2FyZFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zbmFwcGVkQ2FyZFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zbmFwcGVkQ2FyZFRpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuc25hcHBlZENhcmRUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLnNuYXBwZWRDYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnNuYXBwZWRDYXJkSXNNZWxkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU21vb3RobHkgbGVycCBoYW5kIGNhcmQgdmlzdWFscyBpbnRvIHRoZWlyIHN1aXQtc29ydGVkIDItcm93IHBvc2l0aW9uc1xuICAgIGNvbnN0IGxlcnBSYXRlID0gTWF0aC5taW4oMSwgZHQgKiAxNik7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMuY2FyZFZpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHYueCArPSAodi50YXJnZXRYIC0gdi54KSAqIGxlcnBSYXRlO1xuICAgICAgdi55ICs9ICh2LnRhcmdldFkgLSB2LnkpICogbGVycFJhdGU7XG4gICAgICB2LnJvdCArPSAodi50YXJnZXRSb3QgLSB2LnJvdCkgKiBsZXJwUmF0ZTtcbiAgICAgIHYuc2NhbGUgKz0gKHYudGFyZ2V0U2NhbGUgLSB2LnNjYWxlKSAqIGxlcnBSYXRlO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmZseWluZ0NhcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmID0gdGhpcy5mbHlpbmdDYXJkc1tpXTtcbiAgICAgIGYudCArPSBkdDtcbiAgICAgIGlmIChmLnQgPj0gZi5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLmZseWluZ0NhcmRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMjYwICogZHQ7XG4gICAgICBwLmFscGhhID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBUYWJsZVJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgdGhpcy5sYXN0U3RhdGUgPSBzdGF0ZTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHN0YXRlKTtcbiAgICB0aGlzLmRyYXdGZWx0QmFja2dyb3VuZChjdHgsIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZHJhd1RpdGxlU2hvd2Nhc2UoY3R4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3T3Bwb25lbnRIYW5kcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdDZW50ZXJQaWxlcyhjdHgsIHN0YXRlKTtcbiAgICB0aGlzLmRyYXdIYW5kKGN0eCwgc3RhdGUpO1xuICAgIHRoaXMuZHJhd0ZseWluZ0NhcmRzKGN0eCwgc3RhdGUud2lsZFJhbmspO1xuICAgIHRoaXMuZHJhd1BhcnRpY2xlcyhjdHgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0ZlbHRCYWNrZ3JvdW5kKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBkcmF3UGluc3RyaXBlczogYm9vbGVhbik6IHZvaWQge1xuICAgIC8vIFJpY2ggZ3JlZW4gYmFpemUgZmVsdCBiYXNlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMTg1YzM2JztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuZmVsdExvYWRlZCAmJiB0aGlzLmZlbHRQYXR0ZXJuKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnNjYWxlKDAuNDUsIDAuNDUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHRoaXMuZmVsdFBhdHRlcm47XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCAvIDAuNDUgKyAxLCB0aGlzLmhlaWdodCAvIDAuNDUgKyAxKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU29mdCBuYXR1cmFsIG92ZXJoZWFkIGxpZ2h0aW5nICYgZWRnZSB2aWduZXR0ZSAobWF0Y2hpbmcgNTEyOC5qcGcpXG4gICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICB0aGlzLmhlaWdodCAqIDAuNDQsXG4gICAgICBNYXRoLm1pbih0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjEsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyXG4gICAgKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSg0NiwgMTM4LCA4MiwgMC4yMiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDE0LCA2NiwgMzYsIDAuMTIpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNCwgMjQsIDEzLCAwLjUyKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgZG91YmxlIGhvcml6b250YWwgdGFibGUgcGluc3RyaXBlcyAobWF0Y2hpbmcgNTEyOC5qcGcpXG4gICAgaWYgKGRyYXdQaW5zdHJpcGVzKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjEwLCAyMjAsIDE1MiwgMC4yMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG5cbiAgICAgIC8vIFRvcCBkb3VibGUgcGluc3RyaXBlIHVuZGVyIHRvcCBvcHBvbmVudCdzIGhhbmRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgdGhpcy50b3BMaW5lWSk7XG4gICAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIHRoaXMudG9wTGluZVkpO1xuICAgICAgY3R4Lm1vdmVUbygwLCB0aGlzLnRvcExpbmVZICsgNik7XG4gICAgICBjdHgubGluZVRvKHRoaXMud2lkdGgsIHRoaXMudG9wTGluZVkgKyA2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gQm90dG9tIGRvdWJsZSBwaW5zdHJpcGUgYmVoaW5kIHBsYXllcidzIGxvd2VyIGhhbmQgcm93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHRoaXMuYm90dG9tTGluZVkpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB0aGlzLmJvdHRvbUxpbmVZKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgdGhpcy5ib3R0b21MaW5lWSArIDYpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB0aGlzLmJvdHRvbUxpbmVZICsgNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGl0bGVTaG93Y2FzZShjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuaGVpZ2h0ICogMC41NDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDk2LCB0aGlzLndpZHRoICogMC4xOCk7XG4gICAgY29uc3QgY2FyZEggPSBjYXJkVyAqIDEuNDtcbiAgICBjb25zdCBzYW1wbGVDYXJkczogQ2FyZFtdID0gW1xuICAgICAgeyBpZDogMTAwMSwgZGVjazogMCwgc3VpdDogJ1MnLCByYW5rOiAxLCBpc1ByaW50ZWRKb2tlcjogZmFsc2UgfSxcbiAgICAgIHsgaWQ6IDEwMDIsIGRlY2s6IDAsIHN1aXQ6ICdTJywgcmFuazogMTMsIGlzUHJpbnRlZEpva2VyOiBmYWxzZSB9LFxuICAgICAgeyBpZDogMTAwMywgZGVjazogMCwgc3VpdDogJ0gnLCByYW5rOiAxMiwgaXNQcmludGVkSm9rZXI6IGZhbHNlIH0sXG4gICAgICB7IGlkOiAxMDA0LCBkZWNrOiAwLCBzdWl0OiAnQycsIHJhbms6IDcsIGlzUHJpbnRlZEpva2VyOiBmYWxzZSB9LFxuICAgICAgeyBpZDogMTAwNSwgZGVjazogMCwgc3VpdDogJ0onLCByYW5rOiAwLCBpc1ByaW50ZWRKb2tlcjogdHJ1ZSB9LFxuICAgIF07XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjI7XG4gICAgc2FtcGxlQ2FyZHMuZm9yRWFjaCgoY2FyZCwgaSkgPT4ge1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gaSAtIDI7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnRpbWUgKiAxLjIgKyBpICogMC45KSAqIDU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShjeCArIG9mZnNldCAqIChjYXJkVyAqIDAuNjUpLCBjeSArIE1hdGguYWJzKG9mZnNldCkgKiAxNCArIGJvYik7XG4gICAgICBjdHgucm90YXRlKG9mZnNldCAqIDAuMTMpO1xuICAgICAgdGhpcy5kcmF3Q2FyZEZhY2UoY3R4LCAtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIGNhcmQsIDcsIGZhbHNlLCBmYWxzZSk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH0pO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVUaHJlZVJvd0NvdW50cyhcbiAgICB0b3RhbENhcmRzOiBudW1iZXIsXG4gICAgZ3JvdXBTaXplczogbnVtYmVyW11cbiAgKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgICBpZiAodG90YWxDYXJkcyA8PSAwKSByZXR1cm4gWzAsIDAsIDBdO1xuICAgIGlmICh0b3RhbENhcmRzIDw9IDMpIHJldHVybiBbdG90YWxDYXJkcywgMCwgMF07XG4gICAgaWYgKHRvdGFsQ2FyZHMgPD0gNikge1xuICAgICAgY29uc3QgYzAgPSBNYXRoLmNlaWwodG90YWxDYXJkcyAvIDIpO1xuICAgICAgcmV0dXJuIFtjMCwgdG90YWxDYXJkcyAtIGMwLCAwXTtcbiAgICB9XG5cbiAgICAvLyBEZWZhdWx0IGJhbGFuY2VkIDMtcm93IHNwbGl0IChlLmcuIDIxIC0+IDcsNyw3OyAyMiAtPiA4LDcsNylcbiAgICBjb25zdCBkZWZhdWx0QzAgPSBNYXRoLmNlaWwodG90YWxDYXJkcyAvIDMpO1xuICAgIGNvbnN0IHJlbSA9IHRvdGFsQ2FyZHMgLSBkZWZhdWx0QzA7XG4gICAgY29uc3QgZGVmYXVsdEMxID0gTWF0aC5jZWlsKHJlbSAvIDIpO1xuICAgIGNvbnN0IGRlZmF1bHRDMiA9IHJlbSAtIGRlZmF1bHRDMTtcblxuICAgIGlmIChncm91cFNpemVzLmxlbmd0aCA8PSAxKSB7XG4gICAgICByZXR1cm4gW2RlZmF1bHRDMCwgZGVmYXVsdEMxLCBkZWZhdWx0QzJdO1xuICAgIH1cblxuICAgIC8vIEJ1aWxkIGdyb3VwIGJvdW5kYXJpZXMgYW5kIHNtYWxsLWdyb3VwIHJhbmdlcyAoZm9ybWVkIG1lbGRzIG9mIHNpemUgMi4uNSlcbiAgICBjb25zdCBib3VuZGFyaWVzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgY29uc3Qgc21hbGxHcm91cFJhbmdlczogW251bWJlciwgbnVtYmVyXVtdID0gW107XG4gICAgbGV0IGFjYyA9IDA7XG4gICAgZm9yIChsZXQgZyA9IDA7IGcgPCBncm91cFNpemVzLmxlbmd0aDsgZysrKSB7XG4gICAgICBjb25zdCBzeiA9IGdyb3VwU2l6ZXNbZ107XG4gICAgICBjb25zdCBzdGFydCA9IGFjYztcbiAgICAgIGNvbnN0IGVuZCA9IGFjYyArIHN6O1xuICAgICAgaWYgKHN6ID49IDIgJiYgc3ogPD0gNSkge1xuICAgICAgICBzbWFsbEdyb3VwUmFuZ2VzLnB1c2goW3N0YXJ0LCBlbmRdKTtcbiAgICAgIH1cbiAgICAgIGFjYyA9IGVuZDtcbiAgICAgIGlmIChhY2MgPiAwICYmIGFjYyA8IHRvdGFsQ2FyZHMpIHtcbiAgICAgICAgYm91bmRhcmllcy5hZGQoYWNjKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzcGxpdHNTbWFsbEdyb3VwID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBmb3IgKGNvbnN0IFtzdGFydCwgZW5kXSBvZiBzbWFsbEdyb3VwUmFuZ2VzKSB7XG4gICAgICAgIGlmIChpZHggPiBzdGFydCAmJiBpZHggPCBlbmQpIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH07XG5cbiAgICBjb25zdCBpZGVhbCA9IHRvdGFsQ2FyZHMgLyAzO1xuICAgIGNvbnN0IG1pblJvdyA9IE1hdGgubWF4KDMsIE1hdGguZmxvb3IoaWRlYWwpIC0gMik7XG4gICAgY29uc3QgbWF4Um93ID0gTWF0aC5taW4oOSwgTWF0aC5jZWlsKGlkZWFsKSArIDIpO1xuXG4gICAgbGV0IGJlc3RDb3VudHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFtkZWZhdWx0QzAsIGRlZmF1bHRDMSwgZGVmYXVsdEMyXTtcbiAgICBsZXQgYmVzdFNjb3JlID0gSW5maW5pdHk7XG5cbiAgICBmb3IgKGxldCBzMSA9IG1pblJvdzsgczEgPD0gTWF0aC5taW4obWF4Um93LCB0b3RhbENhcmRzIC0gMiAqIG1pblJvdyk7IHMxKyspIHtcbiAgICAgIGNvbnN0IG1pblMyID0gTWF0aC5tYXgoczEgKyBtaW5Sb3csIHRvdGFsQ2FyZHMgLSBtYXhSb3cpO1xuICAgICAgY29uc3QgbWF4UzIgPSBNYXRoLm1pbihzMSArIG1heFJvdywgdG90YWxDYXJkcyAtIG1pblJvdyk7XG4gICAgICBmb3IgKGxldCBzMiA9IG1pblMyOyBzMiA8PSBtYXhTMjsgczIrKykge1xuICAgICAgICBjb25zdCBjMCA9IHMxO1xuICAgICAgICBjb25zdCBjMSA9IHMyIC0gczE7XG4gICAgICAgIGNvbnN0IGMyID0gdG90YWxDYXJkcyAtIHMyO1xuXG4gICAgICAgIGxldCBzY29yZSA9XG4gICAgICAgICAgTWF0aC5hYnMoYzAgLSBpZGVhbCkgKyBNYXRoLmFicyhjMSAtIGlkZWFsKSArIE1hdGguYWJzKGMyIC0gaWRlYWwpO1xuICAgICAgICBpZiAoYm91bmRhcmllcy5oYXMoczEpKSBzY29yZSAtPSAyLjI7XG4gICAgICAgIGlmIChib3VuZGFyaWVzLmhhcyhzMikpIHNjb3JlIC09IDIuMjtcbiAgICAgICAgaWYgKHNwbGl0c1NtYWxsR3JvdXAoczEpKSBzY29yZSArPSA0LjA7XG4gICAgICAgIGlmIChzcGxpdHNTbWFsbEdyb3VwKHMyKSkgc2NvcmUgKz0gNC4wO1xuICAgICAgICBpZiAoYzAgPiA4KSBzY29yZSArPSAxLjU7XG4gICAgICAgIGlmIChjMSA+IDgpIHNjb3JlICs9IDEuNTtcbiAgICAgICAgaWYgKGMyID4gOCkgc2NvcmUgKz0gMS41O1xuXG4gICAgICAgIGlmIChzY29yZSA8IGJlc3RTY29yZSkge1xuICAgICAgICAgIGJlc3RTY29yZSA9IHNjb3JlO1xuICAgICAgICAgIGJlc3RDb3VudHMgPSBbYzAsIGMxLCBjMl07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gYmVzdENvdW50cztcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dChzdGF0ZTogVGFibGVSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IFcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IEggPSB0aGlzLmhlaWdodDtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gSCA+PSBXO1xuXG4gICAgLy8gMS4gUGxheWVyJ3MgMy1yb3cgaGFuZCBzaXppbmcgYXQgYm90dG9tIChncm91cC1hd2FyZSBzcGxpdCBrZWVwcyBmb3JtZWQgbWVsZHMgaW50YWN0KVxuICAgIGNvbnN0IHZpZXdlciA9IHN0YXRlLnBsYXllcnNbc3RhdGUudmlld2luZ1BsYXllckluZGV4XTtcbiAgICBjb25zdCB0b3RhbENhcmRzID0gdmlld2VyID8gdmlld2VyLmhhbmQubGVuZ3RoIDogMDtcbiAgICBjb25zdCByb3dDb3VudHMgPSB0aGlzLmNvbXB1dGVUaHJlZVJvd0NvdW50cyhcbiAgICAgIHRvdGFsQ2FyZHMsXG4gICAgICB2aWV3ZXIgPyB2aWV3ZXIuZ3JvdXBTaXplcyA6IFtdXG4gICAgKTtcbiAgICBjb25zdCBhY3RpdmVSb3dDb3VudCA9IHJvd0NvdW50cy5maWx0ZXIoKGMpID0+IGMgPiAwKS5sZW5ndGg7XG4gICAgY29uc3QgbWF4Um93Q2FyZHMgPSBNYXRoLm1heCgxLCByb3dDb3VudHNbMF0sIHJvd0NvdW50c1sxXSwgcm93Q291bnRzWzJdKTtcblxuICAgIGNvbnN0IHNpZGVQYWQgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMjgsIFcgKiAwLjAzKSk7XG4gICAgY29uc3QgYXZhaWxXID0gVyAtIHNpZGVQYWQgKiAyO1xuXG4gICAgLy8gUGljayBjcmlzcCwgcmVhZGFibGUgY2FyZCBzaXplIHRoYXQgZml0cyAzIHJvd3MgY29tZm9ydGFibHkgb24gYm90aCBwb3J0cmFpdCBwaG9uZXMgYW5kIGRlc2t0b3BcbiAgICBjb25zdCBtYXhDYXJkSCA9IGlzUG9ydHJhaXRcbiAgICAgID8gTWF0aC5taW4oMTEyLCBIICogMC4xMjgpXG4gICAgICA6IE1hdGgubWluKDEwNCwgSCAqIDAuMTQ1KTtcbiAgICBjb25zdCBtaW5DYXJkSCA9IE1hdGgubWluKDgwLCBNYXRoLm1heCg1MCwgTWF0aC5yb3VuZChIICogMC4xMzUpKSk7XG4gICAgbGV0IGNhcmRIID0gTWF0aC5tYXgobWluQ2FyZEgsIE1hdGgucm91bmQobWF4Q2FyZEgpKTtcbiAgICBsZXQgY2FyZFcgPSBNYXRoLnJvdW5kKGNhcmRIICogMC43Mik7XG5cbiAgICAvLyBFbnN1cmUgYXQgbGVhc3QgfjQ0JSBvZiBlYWNoIGNhcmQncyB3aWR0aCBpcyBleHBvc2VkIHNvIHJhbmsgJiBzdWl0IHBpcHMgaGF2ZSBnZW5lcm91cyBicmVhdGhpbmcgcm9vbVxuICAgIGNvbnN0IG1pbkV4cG9zZVJhdGlvID0gMC40NDtcbiAgICBjb25zdCBtYXhDYXJkV0ZvclJvdyA9XG4gICAgICBhdmFpbFcgLyAoMSArIE1hdGgubWF4KDAsIG1heFJvd0NhcmRzIC0gMSkgKiBtaW5FeHBvc2VSYXRpbyk7XG4gICAgaWYgKGNhcmRXID4gbWF4Q2FyZFdGb3JSb3cpIHtcbiAgICAgIGNhcmRXID0gTWF0aC5tYXgoNDYsIE1hdGguZmxvb3IobWF4Q2FyZFdGb3JSb3cpKTtcbiAgICAgIGNhcmRIID0gTWF0aC5yb3VuZChjYXJkVyAvIDAuNzIpO1xuICAgIH1cblxuICAgIGNvbnN0IHJvd092ZXJsYXBZID0gTWF0aC5yb3VuZChjYXJkSCAqIDAuNjApO1xuICAgIGNvbnN0IGhhbmRUb3RhbEggPVxuICAgICAgY2FyZEggKyBNYXRoLm1heCgwLCBhY3RpdmVSb3dDb3VudCAtIDEpICogcm93T3ZlcmxhcFk7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gTWF0aC5tYXgoMTIsIE1hdGgucm91bmQoSCAqIDAuMDIyKSk7XG4gICAgY29uc3Qgcm93MFkgPSBIIC0gYm90dG9tTWFyZ2luIC0gaGFuZFRvdGFsSDtcbiAgICBjb25zdCByb3dZcyA9IFtyb3cwWSwgcm93MFkgKyByb3dPdmVybGFwWSwgcm93MFkgKyByb3dPdmVybGFwWSAqIDJdO1xuICAgIHRoaXMuaGFuZFJvd0Jhc2VZcyA9IHJvd1lzO1xuXG4gICAgY29uc3Qgc2VsZWN0TGlmdCA9IE1hdGgubWF4KDE0LCBNYXRoLnJvdW5kKGNhcmRIICogMC4xOSkpO1xuICAgIGNvbnN0IHBvaW50c0JhZGdlSCA9IHRoaXMud2lkdGggPCA0MzAgPyAyMCA6IDIyO1xuICAgIHRoaXMucG9pbnRzQmFkZ2VCb3R0b21ZID0gTWF0aC5tYXgoODgsIE1hdGgucm91bmQocm93MFkgLSBzZWxlY3RMaWZ0IC0gMjMpKTtcbiAgICB0aGlzLmFjdGlvbkJhclkgPSBNYXRoLm1heCg2NCwgTWF0aC5yb3VuZCh0aGlzLnBvaW50c0JhZGdlQm90dG9tWSAtIHBvaW50c0JhZGdlSCAtIDYpKTtcbiAgICBjb25zdCBsYXN0Um93SWR4ID0gTWF0aC5tYXgoMCwgYWN0aXZlUm93Q291bnQgLSAxKTtcbiAgICB0aGlzLmJvdHRvbUxpbmVZID0gTWF0aC5yb3VuZChyb3dZc1tsYXN0Um93SWR4XSArIGNhcmRIICogMC42Mik7XG5cbiAgICAvLyAyLiBUb3Agb3Bwb25lbnQgZmFuIGJhbmRcbiAgICBjb25zdCB0b3BDYXJkSCA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbig3OCwgTWF0aC5yb3VuZChIICogMC4wOTIpKSk7XG4gICAgY29uc3QgdG9wT3Bwb25lbnRDZW50ZXJZID0gTWF0aC5tYXgoNTQsIE1hdGgucm91bmQoSCAqIDAuMDc1KSkgKyB0b3BDYXJkSCAqIDAuMjU7XG4gICAgdGhpcy50b3BMaW5lWSA9IE1hdGgucm91bmQodG9wT3Bwb25lbnRDZW50ZXJZICsgdG9wQ2FyZEggKiAwLjU0KTtcblxuICAgIC8vIDMuIENlbnRlciBwbGF5IHZlcnRpY2FsIGJhbmQgKGNsZWFubHkgYmV0d2VlbiB0b3AgcGluc3RyaXBlIGFuZCBjb250ZXh0dWFsIGFjdGlvbiBiYXIgLyAzLXJvdyBoYW5kKVxuICAgIGNvbnN0IHBsYXlUb3AgPSB0aGlzLnRvcExpbmVZICsgMTI7XG4gICAgY29uc3QgcGxheUJvdHRvbSA9IE1hdGgubWF4KHBsYXlUb3AgKyA5MCwgdGhpcy5hY3Rpb25CYXJZIC0gNTIpO1xuICAgIGNvbnN0IGNlbnRlclkgPSBNYXRoLnJvdW5kKChwbGF5VG9wICsgcGxheUJvdHRvbSkgKiAwLjUpO1xuXG4gICAgLy8gNC4gT3Bwb25lbnQgc2VhdCBwb3NpdGlvbnNcbiAgICB0aGlzLm9wcG9uZW50U2VhdHMgPSBbXTtcbiAgICB0aGlzLnNlYXRDZW50ZXJzID0gbmV3IEFycmF5KHN0YXRlLnBsYXllcnMubGVuZ3RoKTtcbiAgICBjb25zdCBvcHBJbmRpY2VzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RhdGUucGxheWVycy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGkgPT09IHN0YXRlLnZpZXdpbmdQbGF5ZXJJbmRleCkge1xuICAgICAgICB0aGlzLnNlYXRDZW50ZXJzW2ldID0geyB4OiBXICogMC41LCB5OiByb3cwWSArIGhhbmRUb3RhbEggKiAwLjUgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG9wcEluZGljZXMucHVzaChpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBzaWRlQ2FyZEggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNjQsIE1hdGgucm91bmQoVyAqIDAuMTM1KSkpO1xuICAgIGNvbnN0IGxlZnRFZGdlWCA9IE1hdGgucm91bmQoc2lkZUNhcmRIICogMC41MiArIDQpO1xuICAgIGNvbnN0IHJpZ2h0RWRnZVggPSBNYXRoLnJvdW5kKFcgLSBzaWRlQ2FyZEggKiAwLjUyIC0gNCk7XG4gICAgY29uc3QgaGFzU2lkZU9wcG9uZW50cyA9IG9wcEluZGljZXMubGVuZ3RoID49IDI7XG5cbiAgICBpZiAob3BwSW5kaWNlcy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGNvbnN0IGlkeCA9IG9wcEluZGljZXNbMF07XG4gICAgICB0aGlzLm9wcG9uZW50U2VhdHMucHVzaCh7XG4gICAgICAgIHBsYXllckluZGV4OiBpZHgsXG4gICAgICAgIHBvc2l0aW9uOiAndG9wJyxcbiAgICAgICAgY3g6IFcgKiAwLjUsXG4gICAgICAgIGN5OiB0b3BPcHBvbmVudENlbnRlclksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc2VhdENlbnRlcnNbaWR4XSA9IHsgeDogVyAqIDAuNSwgeTogdG9wT3Bwb25lbnRDZW50ZXJZIH07XG4gICAgfSBlbHNlIGlmIChvcHBJbmRpY2VzLmxlbmd0aCA9PT0gMikge1xuICAgICAgLy8gMy1wbGF5ZXIgdGFibGU6IExlZnQgJiBSaWdodCBzaWRlIHN0YWNrc1xuICAgICAgY29uc3QgbGVmdElkeCA9IG9wcEluZGljZXNbMF07XG4gICAgICBjb25zdCByaWdodElkeCA9IG9wcEluZGljZXNbMV07XG4gICAgICB0aGlzLm9wcG9uZW50U2VhdHMucHVzaChcbiAgICAgICAgeyBwbGF5ZXJJbmRleDogbGVmdElkeCwgcG9zaXRpb246ICdsZWZ0JywgY3g6IGxlZnRFZGdlWCwgY3k6IGNlbnRlclkgfSxcbiAgICAgICAgeyBwbGF5ZXJJbmRleDogcmlnaHRJZHgsIHBvc2l0aW9uOiAncmlnaHQnLCBjeDogcmlnaHRFZGdlWCwgY3k6IGNlbnRlclkgfVxuICAgICAgKTtcbiAgICAgIHRoaXMuc2VhdENlbnRlcnNbbGVmdElkeF0gPSB7IHg6IGxlZnRFZGdlWCwgeTogY2VudGVyWSB9O1xuICAgICAgdGhpcy5zZWF0Q2VudGVyc1tyaWdodElkeF0gPSB7IHg6IHJpZ2h0RWRnZVgsIHk6IGNlbnRlclkgfTtcbiAgICB9IGVsc2UgaWYgKG9wcEluZGljZXMubGVuZ3RoID49IDMpIHtcbiAgICAgIC8vIDQtcGxheWVyIHRhYmxlOiBMZWZ0LCBUb3AtQ2VudGVyLCBSaWdodFxuICAgICAgY29uc3QgbGVmdElkeCA9IG9wcEluZGljZXNbMF07XG4gICAgICBjb25zdCB0b3BJZHggPSBvcHBJbmRpY2VzWzFdO1xuICAgICAgY29uc3QgcmlnaHRJZHggPSBvcHBJbmRpY2VzWzJdO1xuICAgICAgdGhpcy5vcHBvbmVudFNlYXRzLnB1c2goXG4gICAgICAgIHsgcGxheWVySW5kZXg6IGxlZnRJZHgsIHBvc2l0aW9uOiAnbGVmdCcsIGN4OiBsZWZ0RWRnZVgsIGN5OiBjZW50ZXJZIH0sXG4gICAgICAgIHsgcGxheWVySW5kZXg6IHRvcElkeCwgcG9zaXRpb246ICd0b3AnLCBjeDogVyAqIDAuNSwgY3k6IHRvcE9wcG9uZW50Q2VudGVyWSB9LFxuICAgICAgICB7IHBsYXllckluZGV4OiByaWdodElkeCwgcG9zaXRpb246ICdyaWdodCcsIGN4OiByaWdodEVkZ2VYLCBjeTogY2VudGVyWSB9XG4gICAgICApO1xuICAgICAgdGhpcy5zZWF0Q2VudGVyc1tsZWZ0SWR4XSA9IHsgeDogbGVmdEVkZ2VYLCB5OiBjZW50ZXJZIH07XG4gICAgICB0aGlzLnNlYXRDZW50ZXJzW3RvcElkeF0gPSB7IHg6IFcgKiAwLjUsIHk6IHRvcE9wcG9uZW50Q2VudGVyWSB9O1xuICAgICAgdGhpcy5zZWF0Q2VudGVyc1tyaWdodElkeF0gPSB7IHg6IHJpZ2h0RWRnZVgsIHk6IGNlbnRlclkgfTtcbiAgICB9XG5cbiAgICAvLyA1LiBDZW50ZXIgU3RvY2sgKyBEaXNjYXJkICsgQ3V0IEpva2VyIHNpemVkIHRvIHN0YXkgY2xlYW5seSBjbGVhciBvZiBzaWRlIG9wcG9uZW50cyBhbmQgMy1yb3cgaGFuZFxuICAgIGNvbnN0IHNpZGVSZXNlcnZlID0gaGFzU2lkZU9wcG9uZW50cyA/IHNpZGVDYXJkSCArIDE4IDogMjA7XG4gICAgY29uc3QgaW5uZXJQbGF5VyA9IE1hdGgubWF4KDE1MCwgVyAtIHNpZGVSZXNlcnZlICogMik7XG5cbiAgICBjb25zdCBtYXhQaWxlSEJ5SGVpZ2h0ID0gTWF0aC5tYXgoXG4gICAgICA2OCxcbiAgICAgIE1hdGgubWluKGlzUG9ydHJhaXQgPyAxMDggOiAxMTQsIE1hdGgucm91bmQoKHBsYXlCb3R0b20gLSBwbGF5VG9wKSAqIDAuNDIpKVxuICAgICk7XG4gICAgY29uc3QgbWF4UGlsZVdCeVdpZHRoID0gTWF0aC5mbG9vcigoaW5uZXJQbGF5VyAtIDIwKSAvIDIuODUpO1xuICAgIGNvbnN0IHBpbGVDYXJkVyA9IE1hdGgubWF4KFxuICAgICAgNTAsXG4gICAgICBNYXRoLm1pbihNYXRoLnJvdW5kKG1heFBpbGVIQnlIZWlnaHQgKiAwLjcyKSwgbWF4UGlsZVdCeVdpZHRoKVxuICAgICk7XG4gICAgY29uc3QgcGlsZUNhcmRIID0gTWF0aC5yb3VuZChwaWxlQ2FyZFcgLyAwLjcyKTtcblxuICAgIGNvbnN0IHBpbGVHYXAgPSBNYXRoLm1heCgxNCwgTWF0aC5taW4oNDAsIE1hdGgucm91bmQocGlsZUNhcmRXICogMC4zNCkpKTtcbiAgICAvLyBDdXQgam9rZXIgc3RpY2tzIG91dCB+MC42MiAqIHBpbGVDYXJkVyB0byB0aGUgbGVmdCBvZiBTdG9ja1xuICAgIGNvbnN0IGpva2VyUGVla1cgPSBNYXRoLnJvdW5kKHBpbGVDYXJkVyAqIDAuNjIpO1xuICAgIGNvbnN0IGNsdXN0ZXJXID0gam9rZXJQZWVrVyArIHBpbGVDYXJkVyArIHBpbGVHYXAgKyBwaWxlQ2FyZFc7XG4gICAgY29uc3QgY2x1c3RlclN0YXJ0WCA9IE1hdGgucm91bmQoKFcgLSBjbHVzdGVyVykgKiAwLjUpO1xuXG4gICAgdGhpcy5zdG9ja1JlY3QgPSB7XG4gICAgICB4OiBjbHVzdGVyU3RhcnRYICsgam9rZXJQZWVrVyxcbiAgICAgIHk6IE1hdGgucm91bmQoY2VudGVyWSAtIHBpbGVDYXJkSCAqIDAuNSksXG4gICAgICB3OiBwaWxlQ2FyZFcsXG4gICAgICBoOiBwaWxlQ2FyZEgsXG4gICAgfTtcbiAgICB0aGlzLmRpc2NhcmRSZWN0ID0ge1xuICAgICAgeDogdGhpcy5zdG9ja1JlY3QueCArIHBpbGVDYXJkVyArIHBpbGVHYXAsXG4gICAgICB5OiBNYXRoLnJvdW5kKGNlbnRlclkgLSBwaWxlQ2FyZEggKiAwLjUpLFxuICAgICAgdzogcGlsZUNhcmRXLFxuICAgICAgaDogcGlsZUNhcmRILFxuICAgIH07XG5cbiAgICAvLyA2LiBCdWlsZCAzLXJvdyBoYW5kIGNhcmQgc2xvdHMgKHdpdGggbG9naWNhbCBncm91cEluZGV4IHBlciBjYXJkKVxuICAgIHRoaXMuaGFuZFNsb3RzID0gW107XG4gICAgaWYgKCF2aWV3ZXIgfHwgdG90YWxDYXJkcyA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbG9naWNhbEdyb3VwcyA9IHNwbGl0R3JvdXBzRm9yTWF0Y2hpbmcoXG4gICAgICB2aWV3ZXIuaGFuZCxcbiAgICAgIHZpZXdlci5ncm91cFNpemVzLFxuICAgICAgc3RhdGUud2lsZFJhbmtcbiAgICApO1xuICAgIGNvbnN0IGhhbmRJZHhUb0dyb3VwSWR4OiBudW1iZXJbXSA9IG5ldyBBcnJheSh0b3RhbENhcmRzKS5maWxsKDApO1xuICAgIGxldCBnQWNjID0gMDtcbiAgICBmb3IgKGxldCBnaSA9IDA7IGdpIDwgbG9naWNhbEdyb3Vwcy5sZW5ndGg7IGdpKyspIHtcbiAgICAgIGNvbnN0IGdMZW4gPSBsb2dpY2FsR3JvdXBzW2dpXS5sZW5ndGg7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IGdMZW4gJiYgZ0FjYyArIGsgPCB0b3RhbENhcmRzOyBrKyspIHtcbiAgICAgICAgaGFuZElkeFRvR3JvdXBJZHhbZ0FjYyArIGtdID0gZ2k7XG4gICAgICB9XG4gICAgICBnQWNjICs9IGdMZW47XG4gICAgfVxuXG4gICAgLy8gSWRlbnRpZnkgd2hpY2ggbG9naWNhbCBncm91cHMgcmVwcmVzZW50IGdyb3VwZWQvbWVsZCBjYXJkcyB2cyB0cmFpbGluZyB1bmdyb3VwZWQgcmVtYWluZGVyXG4gICAgY29uc3QgaXNHcm91cGVkTG9naWNhbEdyb3VwID0gKGdpOiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGlmIChsb2dpY2FsR3JvdXBzLmxlbmd0aCA8PSAxKSByZXR1cm4gZmFsc2U7XG4gICAgICBjb25zdCBnQ2FyZHMgPSBsb2dpY2FsR3JvdXBzW2dpXTtcbiAgICAgIGlmICghZ0NhcmRzIHx8IGdDYXJkcy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICAgIGlmIChnQ2FyZHMuZXZlcnkoKGMpID0+IGlzV2lsZENhcmQoYywgc3RhdGUud2lsZFJhbmspKSkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAoY2xhc3NpZnlHcm91cChnQ2FyZHMsIHN0YXRlLndpbGRSYW5rKS50eXBlICE9PSAnaW52YWxpZCcpIHJldHVybiB0cnVlO1xuICAgICAgcmV0dXJuIGdpIDwgbG9naWNhbEdyb3Vwcy5sZW5ndGggLSAxO1xuICAgIH07XG5cbiAgICBpbnRlcmZhY2UgUm93SXRlbSB7XG4gICAgICBjYXJkOiBDYXJkO1xuICAgICAgaGFuZEluZGV4OiBudW1iZXI7XG4gICAgICBncm91cEluZGV4OiBudW1iZXI7XG4gICAgICBpc0dyb3VwZWQ6IGJvb2xlYW47XG4gICAgfVxuXG4gICAgaW50ZXJmYWNlIFByZXBhcmVkUm93IHtcbiAgICAgIHJvdzogMCB8IDEgfCAyO1xuICAgICAgeTogbnVtYmVyO1xuICAgICAgaXRlbXM6IFJvd0l0ZW1bXTtcbiAgICAgIHN0ZXA6IG51bWJlcjtcbiAgICAgIHJvd1NwYW46IG51bWJlcjtcbiAgICAgIGV4cGxpY2l0RmVsdEdhcDogbnVtYmVyO1xuICAgICAgc3VidGxlR3JvdXBHYXA6IG51bWJlcjtcbiAgICAgIHJpZ2h0QWxpZ246IGJvb2xlYW47XG4gICAgfVxuXG4gICAgY29uc3QgW2MwLCBjMSwgYzJdID0gcm93Q291bnRzO1xuICAgIGNvbnN0IHJhd1Jvd3M6IHtcbiAgICAgIHJvdzogMCB8IDEgfCAyO1xuICAgICAgeTogbnVtYmVyO1xuICAgICAgY2FyZHM6IENhcmRbXTtcbiAgICAgIHN0YXJ0SGFuZElkeDogbnVtYmVyO1xuICAgIH1bXSA9IFtcbiAgICAgIHsgcm93OiAwLCB5OiByb3dZc1swXSwgY2FyZHM6IHZpZXdlci5oYW5kLnNsaWNlKDAsIGMwKSwgc3RhcnRIYW5kSWR4OiAwIH0sXG4gICAgICB7XG4gICAgICAgIHJvdzogMSxcbiAgICAgICAgeTogcm93WXNbMV0sXG4gICAgICAgIGNhcmRzOiB2aWV3ZXIuaGFuZC5zbGljZShjMCwgYzAgKyBjMSksXG4gICAgICAgIHN0YXJ0SGFuZElkeDogYzAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByb3c6IDIsXG4gICAgICAgIHk6IHJvd1lzWzJdLFxuICAgICAgICBjYXJkczogdmlld2VyLmhhbmQuc2xpY2UoYzAgKyBjMSwgYzAgKyBjMSArIGMyKSxcbiAgICAgICAgc3RhcnRIYW5kSWR4OiBjMCArIGMxLFxuICAgICAgfSxcbiAgICBdO1xuXG4gICAgY29uc3Qgcm93MEhhc0dyb3VwZWQgPSByYXdSb3dzWzBdLmNhcmRzLnNvbWUoKF8sIGkpID0+XG4gICAgICBpc0dyb3VwZWRMb2dpY2FsR3JvdXAoaGFuZElkeFRvR3JvdXBJZHhbaV0gPz8gMClcbiAgICApO1xuXG4gICAgY29uc3QgcHJlcGFyZWRSb3dzOiBQcmVwYXJlZFJvd1tdID0gcmF3Um93cy5tYXAoXG4gICAgICAoeyByb3csIHksIGNhcmRzLCBzdGFydEhhbmRJZHggfSkgPT4ge1xuICAgICAgICBjb25zdCBiYXNlSXRlbXM6IFJvd0l0ZW1bXSA9IGNhcmRzLm1hcCgoY2FyZCwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IGhhbmRJbmRleCA9IHN0YXJ0SGFuZElkeCArIGk7XG4gICAgICAgICAgY29uc3QgZ3JvdXBJbmRleCA9IGhhbmRJZHhUb0dyb3VwSWR4W2hhbmRJbmRleF0gPz8gMDtcbiAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgY2FyZCxcbiAgICAgICAgICAgIGhhbmRJbmRleCxcbiAgICAgICAgICAgIGdyb3VwSW5kZXgsXG4gICAgICAgICAgICBpc0dyb3VwZWQ6IGlzR3JvdXBlZExvZ2ljYWxHcm91cChncm91cEluZGV4KSxcbiAgICAgICAgICB9O1xuICAgICAgICB9KTtcblxuICAgICAgICBjb25zdCBoYXNHcm91cGVkID0gYmFzZUl0ZW1zLnNvbWUoKGl0KSA9PiBpdC5pc0dyb3VwZWQpO1xuICAgICAgICBjb25zdCBpc1dyYXBwZWRHcm91cFJvdyA9IHJvdyA+IDAgJiYgcm93MEhhc0dyb3VwZWQgJiYgaGFzR3JvdXBlZDtcblxuICAgICAgICAvLyBXaGVuIGdyb3VwIGNhcmRzIHdyYXAgb250byBhIG5ldyByb3csIGtlZXAgdW5ncm91cGVkIGNhcmRzIG9uIHRoZSBsZWZ0XG4gICAgICAgIC8vIGFuZCBhbGlnbiB0aGUgd3JhcHBlZCBncm91cCBjYXJkcyBzdGFydGluZyBmcm9tIHRoZSByaWdodCBzaWRlIG9mIHRoZSByb3cuXG4gICAgICAgIGNvbnN0IGl0ZW1zOiBSb3dJdGVtW10gPSBpc1dyYXBwZWRHcm91cFJvd1xuICAgICAgICAgID8gW1xuICAgICAgICAgICAgICAuLi5iYXNlSXRlbXMuZmlsdGVyKChpdCkgPT4gIWl0LmlzR3JvdXBlZCksXG4gICAgICAgICAgICAgIC4uLmJhc2VJdGVtcy5maWx0ZXIoKGl0KSA9PiBpdC5pc0dyb3VwZWQpLFxuICAgICAgICAgICAgXVxuICAgICAgICAgIDogYmFzZUl0ZW1zO1xuXG4gICAgICAgIGlmIChpdGVtcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgcm93LFxuICAgICAgICAgICAgeSxcbiAgICAgICAgICAgIGl0ZW1zLFxuICAgICAgICAgICAgc3RlcDogMCxcbiAgICAgICAgICAgIHJvd1NwYW46IDAsXG4gICAgICAgICAgICBleHBsaWNpdEZlbHRHYXA6IDAsXG4gICAgICAgICAgICBzdWJ0bGVHcm91cEdhcDogMCxcbiAgICAgICAgICAgIHJpZ2h0QWxpZ246IGZhbHNlLFxuICAgICAgICAgIH07XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBtYXhTdGVwID0gTWF0aC5yb3VuZChjYXJkVyAqIDAuNzIpO1xuICAgICAgICBsZXQgYnJlYWtzSW5Sb3cgPSAwO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGl0ZW1zLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICAgIGlmIChpdGVtc1tpXS5ncm91cEluZGV4ICE9PSBpdGVtc1tpICsgMV0uZ3JvdXBJbmRleCkge1xuICAgICAgICAgICAgYnJlYWtzSW5Sb3crKztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBsZXQgc3RlcCA9IDA7XG4gICAgICAgIGxldCByb3dTcGFuID0gY2FyZFc7XG4gICAgICAgIGxldCBleHBsaWNpdEZlbHRHYXAgPSAwO1xuICAgICAgICBsZXQgc3VidGxlR3JvdXBHYXAgPSAwO1xuXG4gICAgICAgIGlmIChzdGF0ZS5oYXNFeHBsaWNpdEdyb3VwcyAmJiBicmVha3NJblJvdyA+IDApIHtcbiAgICAgICAgICAvLyBFeHBsaWNpdCBwbGF5ZXIgZ3JvdXBzIGdldCBhbiBhY3R1YWwgb3BlbiBmZWx0IGdhcCBiZXR3ZWVuIHRoZSByaWdodCBlZGdlIG9mIG9uZSBncm91cCBhbmQgbGVmdCBlZGdlIG9mIHRoZSBuZXh0XG4gICAgICAgICAgZXhwbGljaXRGZWx0R2FwID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKDIyLCBNYXRoLnJvdW5kKGNhcmRXICogMC4yMikpKTtcbiAgICAgICAgICBjb25zdCB3aXRoaW5TdGVwcyA9IE1hdGgubWF4KDAsIGl0ZW1zLmxlbmd0aCAtIDEgLSBicmVha3NJblJvdyk7XG4gICAgICAgICAgY29uc3QgbWluV2l0aGluU3RlcCA9IE1hdGgucm91bmQoY2FyZFcgKiAwLjM2KTtcblxuICAgICAgICAgIGlmICh3aXRoaW5TdGVwcyA+IDApIHtcbiAgICAgICAgICAgIGxldCBpZGVhbFN0ZXAgPVxuICAgICAgICAgICAgICAoYXZhaWxXIC0gKGJyZWFrc0luUm93ICsgMSkgKiBjYXJkVyAtIGJyZWFrc0luUm93ICogZXhwbGljaXRGZWx0R2FwKSAvXG4gICAgICAgICAgICAgIHdpdGhpblN0ZXBzO1xuICAgICAgICAgICAgaWYgKGlkZWFsU3RlcCA8IG1pbldpdGhpblN0ZXApIHtcbiAgICAgICAgICAgICAgZXhwbGljaXRGZWx0R2FwID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZChjYXJkVyAqIDAuMTIpKTtcbiAgICAgICAgICAgICAgaWRlYWxTdGVwID1cbiAgICAgICAgICAgICAgICAoYXZhaWxXIC0gKGJyZWFrc0luUm93ICsgMSkgKiBjYXJkVyAtIGJyZWFrc0luUm93ICogZXhwbGljaXRGZWx0R2FwKSAvXG4gICAgICAgICAgICAgICAgd2l0aGluU3RlcHM7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzdGVwID0gTWF0aC5tYXgoMTgsIE1hdGgubWluKG1heFN0ZXAsIGlkZWFsU3RlcCkpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByb3dTcGFuID1cbiAgICAgICAgICAgIChicmVha3NJblJvdyArIDEpICogY2FyZFcgK1xuICAgICAgICAgICAgYnJlYWtzSW5Sb3cgKiBleHBsaWNpdEZlbHRHYXAgK1xuICAgICAgICAgICAgd2l0aGluU3RlcHMgKiBzdGVwO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHN1YnRsZUdyb3VwR2FwID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDIwLCBNYXRoLnJvdW5kKGNhcmRXICogMC4yMikpKTtcbiAgICAgICAgICBjb25zdCB0b3RhbEdyb3VwR2FwcyA9IGJyZWFrc0luUm93ICogc3VidGxlR3JvdXBHYXA7XG4gICAgICAgICAgY29uc3QgbmVlZGVkU3ByZWFkID0gTWF0aC5tYXgoMSwgaXRlbXMubGVuZ3RoIC0gMSk7XG4gICAgICAgICAgY29uc3QgaWRlYWxTdGVwID1cbiAgICAgICAgICAgIGl0ZW1zLmxlbmd0aCA+IDFcbiAgICAgICAgICAgICAgPyAoYXZhaWxXIC0gY2FyZFcgLSB0b3RhbEdyb3VwR2FwcykgLyBuZWVkZWRTcHJlYWRcbiAgICAgICAgICAgICAgOiAwO1xuICAgICAgICAgIHN0ZXAgPSBNYXRoLm1heCgxOCwgTWF0aC5taW4obWF4U3RlcCwgaWRlYWxTdGVwKSk7XG4gICAgICAgICAgcm93U3BhbiA9IGNhcmRXICsgbmVlZGVkU3ByZWFkICogc3RlcCArIHRvdGFsR3JvdXBHYXBzO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICByb3csXG4gICAgICAgICAgeSxcbiAgICAgICAgICBpdGVtcyxcbiAgICAgICAgICBzdGVwLFxuICAgICAgICAgIHJvd1NwYW4sXG4gICAgICAgICAgZXhwbGljaXRGZWx0R2FwLFxuICAgICAgICAgIHN1YnRsZUdyb3VwR2FwLFxuICAgICAgICAgIHJpZ2h0QWxpZ246IGlzV3JhcHBlZEdyb3VwUm93LFxuICAgICAgICB9O1xuICAgICAgfVxuICAgICk7XG5cbiAgICBjb25zdCBtYXhSb3dTcGFuID0gTWF0aC5tYXgoXG4gICAgICBjYXJkVyxcbiAgICAgIC4uLnByZXBhcmVkUm93cy5tYXAoKHIpID0+IHIucm93U3BhbilcbiAgICApO1xuICAgIGNvbnN0IGhhbmRSaWdodFggPSBNYXRoLnJvdW5kKChXICsgbWF4Um93U3BhbikgKiAwLjUpO1xuXG4gICAgZm9yIChjb25zdCBwciBvZiBwcmVwYXJlZFJvd3MpIHtcbiAgICAgIGlmIChwci5pdGVtcy5sZW5ndGggPT09IDApIGNvbnRpbnVlO1xuICAgICAgbGV0IGN1clggPSBwci5yaWdodEFsaWduXG4gICAgICAgID8gTWF0aC5yb3VuZChoYW5kUmlnaHRYIC0gcHIucm93U3BhbilcbiAgICAgICAgOiBNYXRoLnJvdW5kKChXIC0gcHIucm93U3BhbikgKiAwLjUpO1xuXG4gICAgICBjb25zdCBzaG91bGRQYXJ0Um93ID1cbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nICYmXG4gICAgICAgIHRoaXMuZHJvcFNob3dTbG90SW5kaWNhdG9yICYmXG4gICAgICAgIHRoaXMuZHJvcFRhcmdldFJvdyA9PT0gcHIucm93ICYmXG4gICAgICAgIHRoaXMuZHJvcFZpc3VhbFBvcyA+PSAwO1xuICAgICAgY29uc3QgdmlzaWJsZUNvdW50ID0gc2hvdWxkUGFydFJvd1xuICAgICAgICA/IHByLml0ZW1zLmZpbHRlcigoaXQpID0+IGl0LmNhcmQuaWQgIT09IHRoaXMucHJlc3NlZENhcmRJZCkubGVuZ3RoXG4gICAgICAgIDogcHIuaXRlbXMubGVuZ3RoO1xuICAgICAgY29uc3QgcGFydEhhbGYgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTgsIE1hdGgucm91bmQoY2FyZFcgKiAwLjIyKSkpO1xuICAgICAgbGV0IHZpc2libGVJZHggPSAwO1xuXG4gICAgICBwci5pdGVtcy5mb3JFYWNoKChpdGVtLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IHNsb3RYID0gY3VyWDtcbiAgICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHN0YXRlLnNlbGVjdGVkQ2FyZElkcy5oYXMoaXRlbS5jYXJkLmlkKTtcbiAgICAgICAgY29uc3QgaXNIb3ZlcmVkID0gIXRoaXMuaXNEcmFnZ2luZyAmJiBpdGVtLmNhcmQuaWQgPT09IHRoaXMuaG92ZXJlZENhcmRJZDtcbiAgICAgICAgY29uc3QgbGlmdCA9IGlzU2VsZWN0ZWQgPyBzZWxlY3RMaWZ0IDogaXNIb3ZlcmVkID8gNyA6IDA7XG4gICAgICAgIGNvbnN0IHNsb3RZID0gcHIueSAtIGxpZnQ7XG5cbiAgICAgICAgdGhpcy5oYW5kU2xvdHMucHVzaCh7XG4gICAgICAgICAgY2FyZDogaXRlbS5jYXJkLFxuICAgICAgICAgIGhhbmRJbmRleDogaXRlbS5oYW5kSW5kZXgsXG4gICAgICAgICAgZ3JvdXBJbmRleDogaXRlbS5ncm91cEluZGV4LFxuICAgICAgICAgIHJvdzogcHIucm93LFxuICAgICAgICAgIHg6IHNsb3RYLFxuICAgICAgICAgIHk6IHNsb3RZLFxuICAgICAgICAgIHc6IGNhcmRXLFxuICAgICAgICAgIGg6IGNhcmRILFxuICAgICAgICB9KTtcblxuICAgICAgICBsZXQgcGFydE9mZnNldFggPSAwO1xuICAgICAgICBjb25zdCBpc0RyYWdnZWRDYXJkID1cbiAgICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgJiYgaXRlbS5jYXJkLmlkID09PSB0aGlzLnByZXNzZWRDYXJkSWQ7XG4gICAgICAgIGlmIChzaG91bGRQYXJ0Um93ICYmICFpc0RyYWdnZWRDYXJkICYmIHZpc2libGVDb3VudCA+IDApIHtcbiAgICAgICAgICBpZiAodGhpcy5kcm9wVmlzdWFsUG9zIDw9IDApIHtcbiAgICAgICAgICAgIHBhcnRPZmZzZXRYID0gdmlzaWJsZUlkeCA9PT0gMCA/IHBhcnRIYWxmICogMC45IDogcGFydEhhbGYgKiAwLjU1O1xuICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy5kcm9wVmlzdWFsUG9zID49IHZpc2libGVDb3VudCkge1xuICAgICAgICAgICAgcGFydE9mZnNldFggPVxuICAgICAgICAgICAgICB2aXNpYmxlSWR4ID09PSB2aXNpYmxlQ291bnQgLSAxXG4gICAgICAgICAgICAgICAgPyAtcGFydEhhbGYgKiAwLjlcbiAgICAgICAgICAgICAgICA6IC1wYXJ0SGFsZiAqIDAuNTU7XG4gICAgICAgICAgfSBlbHNlIGlmICh2aXNpYmxlSWR4IDwgdGhpcy5kcm9wVmlzdWFsUG9zKSB7XG4gICAgICAgICAgICBwYXJ0T2Zmc2V0WCA9XG4gICAgICAgICAgICAgIHZpc2libGVJZHggPT09IHRoaXMuZHJvcFZpc3VhbFBvcyAtIDFcbiAgICAgICAgICAgICAgICA/IC1wYXJ0SGFsZlxuICAgICAgICAgICAgICAgIDogLXBhcnRIYWxmICogMC42O1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBwYXJ0T2Zmc2V0WCA9XG4gICAgICAgICAgICAgIHZpc2libGVJZHggPT09IHRoaXMuZHJvcFZpc3VhbFBvcyA/IHBhcnRIYWxmIDogcGFydEhhbGYgKiAwLjY7XG4gICAgICAgICAgfVxuICAgICAgICAgIHZpc2libGVJZHgrKztcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHRhcmdldFZpc3VhbFggPSBNYXRoLm1heChcbiAgICAgICAgICA0LFxuICAgICAgICAgIE1hdGgubWluKFcgLSBjYXJkVyAtIDQsIHNsb3RYICsgcGFydE9mZnNldFgpXG4gICAgICAgICk7XG5cbiAgICAgICAgbGV0IHZpcyA9IHRoaXMuY2FyZFZpc3VhbHMuZ2V0KGl0ZW0uY2FyZC5pZCk7XG4gICAgICAgIGlmICghdmlzKSB7XG4gICAgICAgICAgdmlzID0ge1xuICAgICAgICAgICAgeDogdGhpcy5zdG9ja1JlY3QueCxcbiAgICAgICAgICAgIHk6IHRoaXMuc3RvY2tSZWN0LnksXG4gICAgICAgICAgICByb3Q6IDAsXG4gICAgICAgICAgICBzY2FsZTogMC45MixcbiAgICAgICAgICAgIHRhcmdldFg6IHRhcmdldFZpc3VhbFgsXG4gICAgICAgICAgICB0YXJnZXRZOiBzbG90WSxcbiAgICAgICAgICAgIHRhcmdldFJvdDogMCxcbiAgICAgICAgICAgIHRhcmdldFNjYWxlOiBpc1NlbGVjdGVkID8gMS4wNCA6IDEsXG4gICAgICAgICAgfTtcbiAgICAgICAgICB0aGlzLmNhcmRWaXN1YWxzLnNldChpdGVtLmNhcmQuaWQsIHZpcyk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmlzLnRhcmdldFggPSB0YXJnZXRWaXN1YWxYO1xuICAgICAgICAgIHZpcy50YXJnZXRZID0gc2xvdFk7XG4gICAgICAgICAgdmlzLnRhcmdldFJvdCA9IDA7XG4gICAgICAgICAgdmlzLnRhcmdldFNjYWxlID0gaXNTZWxlY3RlZCA/IDEuMDQgOiBpc0hvdmVyZWQgPyAxLjAyIDogMTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChcbiAgICAgICAgICBpIDwgcHIuaXRlbXMubGVuZ3RoIC0gMSAmJlxuICAgICAgICAgIGl0ZW0uZ3JvdXBJbmRleCAhPT0gcHIuaXRlbXNbaSArIDFdLmdyb3VwSW5kZXhcbiAgICAgICAgKSB7XG4gICAgICAgICAgaWYgKHN0YXRlLmhhc0V4cGxpY2l0R3JvdXBzKSB7XG4gICAgICAgICAgICBjdXJYICs9IGNhcmRXICsgcHIuZXhwbGljaXRGZWx0R2FwO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBjdXJYICs9IHByLnN0ZXAgKyBwci5zdWJ0bGVHcm91cEdhcDtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY3VyWCArPSBwci5zdGVwO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5wZW5kaW5nU25hcFNwYXJrbGVDYXJkSWQgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGxhbmRlZCA9IHRoaXMuaGFuZFNsb3RzLmZpbmQoXG4gICAgICAgIChzKSA9PiBzLmNhcmQuaWQgPT09IHRoaXMucGVuZGluZ1NuYXBTcGFya2xlQ2FyZElkXG4gICAgICApO1xuICAgICAgaWYgKGxhbmRlZCkge1xuICAgICAgICB0aGlzLnNwYXduQ2VsZWJyYXRpb24oXG4gICAgICAgICAgbGFuZGVkLnggKyBsYW5kZWQudyAqIDAuNSxcbiAgICAgICAgICBsYW5kZWQueSArIGxhbmRlZC5oICogMC4zNSxcbiAgICAgICAgICAxNFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5wZW5kaW5nU25hcFNwYXJrbGVDYXJkSWQgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd09wcG9uZW50SGFuZHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBUYWJsZVJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgVyA9IHRoaXMud2lkdGg7XG4gICAgY29uc3QgSCA9IHRoaXMuaGVpZ2h0O1xuXG4gICAgZm9yIChjb25zdCBzZWF0IG9mIHRoaXMub3Bwb25lbnRTZWF0cykge1xuICAgICAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1tzZWF0LnBsYXllckluZGV4XTtcbiAgICAgIGlmICghcGxheWVyKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID1cbiAgICAgICAgc2VhdC5wbGF5ZXJJbmRleCA9PT0gc3RhdGUuY3VycmVudFBsYXllckluZGV4ICYmXG4gICAgICAgIHN0YXRlLnR1cm5QaGFzZSAhPT0gJ3JvdW5kX292ZXInO1xuXG4gICAgICBpZiAoc2VhdC5wb3NpdGlvbiA9PT0gJ3RvcCcpIHtcbiAgICAgICAgY29uc3QgY291bnQgPSBNYXRoLm1pbigxNSwgTWF0aC5tYXgoMSwgcGxheWVyLmhhbmQubGVuZ3RoKSk7XG4gICAgICAgIGNvbnN0IGNhcmRIID0gTWF0aC5tYXgoNTQsIE1hdGgubWluKDc4LCBNYXRoLnJvdW5kKEggKiAwLjA5MikpKTtcbiAgICAgICAgY29uc3QgY2FyZFcgPSBNYXRoLnJvdW5kKGNhcmRIICogMC43Mik7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbigxMSwgTWF0aC5tYXgoNiwgKFcgKiAwLjQyIC0gY2FyZFcpIC8gTWF0aC5tYXgoMSwgY291bnQgLSAxKSkpO1xuICAgICAgICBjb25zdCBzcGFuID0gY2FyZFcgKyAoY291bnQgLSAxKSAqIHN0ZXA7XG4gICAgICAgIGNvbnN0IHN0YXJ0WCA9IHNlYXQuY3ggLSBzcGFuICogMC41O1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC40ICogTWF0aC5zaW4odGhpcy50aW1lICogNS4yKTtcbiAgICAgICAgICBjdHguc2hhZG93Q29sb3IgPSBgcmdiYSgyNDYsIDIxMSwgMTE0LCAke3B1bHNlfSlgO1xuICAgICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTg7XG4gICAgICAgIH1cblxuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gY291bnQgPiAxID8gaSAvIChjb3VudCAtIDEpIC0gMC41IDogMDtcbiAgICAgICAgICBjb25zdCB4ID0gc3RhcnRYICsgaSAqIHN0ZXAgKyBjYXJkVyAqIDAuNTtcbiAgICAgICAgICBjb25zdCB5ID0gc2VhdC5jeSArIE1hdGguYWJzKHQpICogNTtcbiAgICAgICAgICBjb25zdCByb3QgPSB0ICogMC4xNDtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC50cmFuc2xhdGUoeCwgeSk7XG4gICAgICAgICAgY3R4LnJvdGF0ZShyb3QpO1xuICAgICAgICAgIHRoaXMuZHJhd0NhcmRCYWNrKGN0eCwgLWNhcmRXICogMC41LCAtY2FyZEggKiAwLjUsIGNhcmRXLCBjYXJkSCwgZmFsc2UpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIExlZnQgb3IgcmlnaHQgdmVydGljYWxseSBzdGFja2VkIGZhY2UtZG93biBjYXJkcyAocm90YXRlZCA5MGRlZyBsaWtlIDUxMjguanBnKVxuICAgICAgICBjb25zdCBjb3VudCA9IE1hdGgubWluKDE0LCBNYXRoLm1heCgxLCBwbGF5ZXIuaGFuZC5sZW5ndGgpKTtcbiAgICAgICAgY29uc3QgY2FyZEggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNjQsIE1hdGgucm91bmQoVyAqIDAuMTM1KSkpO1xuICAgICAgICBjb25zdCBjYXJkVyA9IE1hdGgucm91bmQoY2FyZEggKiAwLjcyKTtcbiAgICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKDkuNSwgTWF0aC5tYXgoNS41LCAoSCAqIDAuMjQgLSBjYXJkVykgLyBNYXRoLm1heCgxLCBjb3VudCAtIDEpKSk7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBjYXJkVyArIChjb3VudCAtIDEpICogc3RlcDtcbiAgICAgICAgY29uc3Qgc3RhcnRZID0gc2VhdC5jeSAtIHNwYW4gKiAwLjU7XG4gICAgICAgIGNvbnN0IGRpciA9IHNlYXQucG9zaXRpb24gPT09ICdsZWZ0JyA/IDEgOiAtMTtcblxuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBpZiAoaXNBY3RpdmUpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNCAqIE1hdGguc2luKHRoaXMudGltZSAqIDUuMik7XG4gICAgICAgICAgY3R4LnNoYWRvd0NvbG9yID0gYHJnYmEoMjQ2LCAyMTEsIDExNCwgJHtwdWxzZX0pYDtcbiAgICAgICAgICBjdHguc2hhZG93Qmx1ciA9IDE4O1xuICAgICAgICB9XG5cbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgdCA9IGNvdW50ID4gMSA/IGkgLyAoY291bnQgLSAxKSAtIDAuNSA6IDA7XG4gICAgICAgICAgY29uc3QgeCA9IHNlYXQuY3g7XG4gICAgICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIGkgKiBzdGVwICsgY2FyZFcgKiAwLjU7XG4gICAgICAgICAgY29uc3Qgcm90ID0gZGlyICogKE1hdGguUEkgKiAwLjUgKyB0ICogMC4wOCk7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgICAgICAgIGN0eC5yb3RhdGUocm90KTtcbiAgICAgICAgICB0aGlzLmRyYXdDYXJkQmFjayhjdHgsIC1jYXJkVyAqIDAuNSwgLWNhcmRIICogMC41LCBjYXJkVywgY2FyZEgsIGZhbHNlKTtcbiAgICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2VudGVyUGlsZXMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YXRlOiBUYWJsZVJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgaXNIdW1hblR1cm4gPVxuICAgICAgc3RhdGUuY3VycmVudFBsYXllckluZGV4ID09PSBzdGF0ZS52aWV3aW5nUGxheWVySW5kZXggJiZcbiAgICAgIChzdGF0ZS50dXJuUGhhc2UgPT09ICdkcmF3JyB8fCBzdGF0ZS50dXJuUGhhc2UgPT09ICdtZWxkX2Rpc2NhcmQnKTtcbiAgICBjb25zdCBjYW5EcmF3ID0gaXNIdW1hblR1cm4gJiYgc3RhdGUudHVyblBoYXNlID09PSAnZHJhdyc7XG5cbiAgICAvLyAxLiBDdXQgSm9rZXIgdHVja2VkIHNpZGV3YXlzIGJlbmVhdGggdGhlIFN0b2NrIHBpbGUgKGNsZWFuLCBubyB0ZXh0IGxhYmVsKVxuICAgIGlmIChzdGF0ZS5jdXRKb2tlckNhcmQpIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjb25zdCBqeCA9IHRoaXMuc3RvY2tSZWN0LnggLSB0aGlzLnN0b2NrUmVjdC53ICogMC4yMjtcbiAgICAgIGNvbnN0IGp5ID0gdGhpcy5zdG9ja1JlY3QueSArIHRoaXMuc3RvY2tSZWN0LmggKiAwLjU7XG4gICAgICBjdHgudHJhbnNsYXRlKGp4LCBqeSk7XG4gICAgICBjdHgucm90YXRlKC1NYXRoLlBJICogMC41KTtcbiAgICAgIGNvbnN0IGp3ID0gdGhpcy5zdG9ja1JlY3QudyAqIDAuOTI7XG4gICAgICBjb25zdCBqaCA9IHRoaXMuc3RvY2tSZWN0LmggKiAwLjkyO1xuICAgICAgdGhpcy5kcmF3Q2FyZEZhY2UoXG4gICAgICAgIGN0eCxcbiAgICAgICAgLWp3ICogMC41LFxuICAgICAgICAtamggKiAwLjUsXG4gICAgICAgIGp3LFxuICAgICAgICBqaCxcbiAgICAgICAgc3RhdGUuY3V0Sm9rZXJDYXJkLFxuICAgICAgICBzdGF0ZS53aWxkUmFuayxcbiAgICAgICAgdHJ1ZSxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIFN0b2NrIFBpbGVcbiAgICBjdHguc2F2ZSgpO1xuICAgIGlmIChjYW5EcmF3KSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNCAqIE1hdGguc2luKHRoaXMudGltZSAqIDQuOCk7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBgcmdiYSgyNDYsIDIxMSwgMTE0LCAke3B1bHNlfSlgO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAyMjtcbiAgICB9XG5cbiAgICBjb25zdCBsYXllcnMgPSBNYXRoLm1pbig0LCBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc3RhdGUuc3RvY2tDb3VudCAvIDIyKSkpO1xuICAgIGZvciAobGV0IGkgPSBsYXllcnMgLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgdGhpcy5kcmF3Q2FyZEJhY2soXG4gICAgICAgIGN0eCxcbiAgICAgICAgdGhpcy5zdG9ja1JlY3QueCAtIGkgKiAxLjgsXG4gICAgICAgIHRoaXMuc3RvY2tSZWN0LnkgLSBpICogMS44LFxuICAgICAgICB0aGlzLnN0b2NrUmVjdC53LFxuICAgICAgICB0aGlzLnN0b2NrUmVjdC5oLFxuICAgICAgICB0cnVlXG4gICAgICApO1xuICAgIH1cbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICBpZiAoY2FuRHJhdykge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDQuOCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDYsIDIxMSwgMTE0LCAke2FscGhhfSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNDtcbiAgICAgIHRoaXMucm91bmRSZWN0UGF0aChcbiAgICAgICAgY3R4LFxuICAgICAgICB0aGlzLnN0b2NrUmVjdC54IC0gMixcbiAgICAgICAgdGhpcy5zdG9ja1JlY3QueSAtIDIsXG4gICAgICAgIHRoaXMuc3RvY2tSZWN0LncgKyA0LFxuICAgICAgICB0aGlzLnN0b2NrUmVjdC5oICsgNCxcbiAgICAgICAgOVxuICAgICAgKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIDMuIERpc2NhcmQgUGlsZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgZFJlY3QgPSB0aGlzLmRpc2NhcmRSZWN0O1xuICAgIC8vIFN1YnRsZSBlbXB0eSBzbG90IG91dGxpbmVcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyMTUsIDIyNSwgMTcwLCAwLjI0KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc2V0TGluZURhc2goWzUsIDRdKTtcbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCBkUmVjdC54LCBkUmVjdC55LCBkUmVjdC53LCBkUmVjdC5oLCA4KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgIGNvbnN0IGNhbkRpc2NhcmRCeVBpbGUgPVxuICAgICAgaXNIdW1hblR1cm4gJiZcbiAgICAgIHN0YXRlLnR1cm5QaGFzZSA9PT0gJ21lbGRfZGlzY2FyZCcgJiZcbiAgICAgIHN0YXRlLnNlbGVjdGVkQ2FyZElkcy5zaXplID09PSAxO1xuXG4gICAgaWYgKChjYW5EcmF3ICYmIHN0YXRlLmRpc2NhcmRQaWxlLmxlbmd0aCA+IDApIHx8IGNhbkRpc2NhcmRCeVBpbGUpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC40ICogTWF0aC5zaW4odGhpcy50aW1lICogNC44ICsgMS4wKTtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGNhbkRpc2NhcmRCeVBpbGVcbiAgICAgICAgPyBgcmdiYSgyNTUsIDE2NSwgMTIwLCAke3B1bHNlfSlgXG4gICAgICAgIDogYHJnYmEoMjQ2LCAyMTEsIDExNCwgJHtwdWxzZX0pYDtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMjI7XG4gICAgfVxuXG4gICAgLy8gUHJldmlvdXMgZGlzY2FyZCBzbGlnaHRseSBhbmdsZWQgdW5kZXJuZWF0aFxuICAgIGlmIChzdGF0ZS5kaXNjYXJkUGlsZS5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3QgcHJldiA9IHN0YXRlLmRpc2NhcmRQaWxlW3N0YXRlLmRpc2NhcmRQaWxlLmxlbmd0aCAtIDJdO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoZFJlY3QueCArIGRSZWN0LncgKiAwLjUgLSAzLCBkUmVjdC55ICsgZFJlY3QuaCAqIDAuNSArIDIpO1xuICAgICAgY3R4LnJvdGF0ZSgtMC4wNyk7XG4gICAgICB0aGlzLmRyYXdDYXJkRmFjZShcbiAgICAgICAgY3R4LFxuICAgICAgICAtZFJlY3QudyAqIDAuNSxcbiAgICAgICAgLWRSZWN0LmggKiAwLjUsXG4gICAgICAgIGRSZWN0LncsXG4gICAgICAgIGRSZWN0LmgsXG4gICAgICAgIHByZXYsXG4gICAgICAgIHN0YXRlLndpbGRSYW5rLFxuICAgICAgICBmYWxzZSxcbiAgICAgICAgZmFsc2VcbiAgICAgICk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFRvcCBkaXNjYXJkIGNhcmRcbiAgICBpZiAoc3RhdGUuZGlzY2FyZFBpbGUubGVuZ3RoID49IDEpIHtcbiAgICAgIGNvbnN0IHRvcCA9IHN0YXRlLmRpc2NhcmRQaWxlW3N0YXRlLmRpc2NhcmRQaWxlLmxlbmd0aCAtIDFdO1xuICAgICAgdGhpcy5kcmF3Q2FyZEZhY2UoXG4gICAgICAgIGN0eCxcbiAgICAgICAgZFJlY3QueCxcbiAgICAgICAgZFJlY3QueSxcbiAgICAgICAgZFJlY3QudyxcbiAgICAgICAgZFJlY3QuaCxcbiAgICAgICAgdG9wLFxuICAgICAgICBzdGF0ZS53aWxkUmFuayxcbiAgICAgICAgZmFsc2UsXG4gICAgICAgIGZhbHNlXG4gICAgICApO1xuICAgIH1cbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICBpZiAoKGNhbkRyYXcgJiYgc3RhdGUuZGlzY2FyZFBpbGUubGVuZ3RoID4gMCkgfHwgY2FuRGlzY2FyZEJ5UGlsZSkge1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDQuOCArIDEuMCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjYW5EaXNjYXJkQnlQaWxlXG4gICAgICAgID8gYHJnYmEoMjU1LCAxNjUsIDEyMCwgJHthbHBoYX0pYFxuICAgICAgICA6IGByZ2JhKDI0NiwgMjExLCAxMTQsICR7YWxwaGF9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi40O1xuICAgICAgdGhpcy5yb3VuZFJlY3RQYXRoKFxuICAgICAgICBjdHgsXG4gICAgICAgIGRSZWN0LnggLSAyLFxuICAgICAgICBkUmVjdC55IC0gMixcbiAgICAgICAgZFJlY3QudyArIDQsXG4gICAgICAgIGRSZWN0LmggKyA0LFxuICAgICAgICA5XG4gICAgICApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGFuZChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc3RhdGU6IFRhYmxlUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBpc0Rpc2NhcmRUdXJuID1cbiAgICAgIHN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleCA9PT0gc3RhdGUudmlld2luZ1BsYXllckluZGV4ICYmXG4gICAgICBzdGF0ZS50dXJuUGhhc2UgPT09ICdtZWxkX2Rpc2NhcmQnO1xuXG4gICAgLy8gU3VidGxlIGFtYmllbnQgZ2xvdyBiZWhpbmQgaGFuZCB3aGVuIGl0J3MgcGxheWVyJ3MgdHVybiB0byB0aHJvdyBhIGNhcmRcbiAgICBpZiAoaXNEaXNjYXJkVHVybiAmJiB0aGlzLmhhbmRTbG90cy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuMTMgKyAwLjA3ICogTWF0aC5zaW4odGhpcy50aW1lICogNC41KTtcbiAgICAgIGNvbnN0IG1pblkgPSB0aGlzLmhhbmRTbG90c1swXS55O1xuICAgICAgY29uc3QgZ2xvd0N5ID0gbWluWSArICh0aGlzLmhlaWdodCAtIG1pblkpICogMC40NTtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWluKHRoaXMud2lkdGggKiAwLjUyLCAodGhpcy5oZWlnaHQgLSBtaW5ZKSAqIDEuMTUpO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgZ2xvd0N5LFxuICAgICAgICAxNixcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgZ2xvd0N5LFxuICAgICAgICByYWRpdXNcbiAgICAgICk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNDgsIDIxNSwgMTE1LCAke3B1bHNlfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0OCwgMjE1LCAxMTUsIDApJyk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCBjb21wYWN0IGdyb3VwLWxhYmVsIG1ldGFkYXRhIHBlciBsb2dpY2FsIGdyb3VwXG4gICAgY29uc3Qgdmlld2VyID0gc3RhdGUucGxheWVyc1tzdGF0ZS52aWV3aW5nUGxheWVySW5kZXhdO1xuICAgIGNvbnN0IGxvZ2ljYWxHcm91cHMgPSB2aWV3ZXJcbiAgICAgID8gc3BsaXRHcm91cHNGb3JNYXRjaGluZyh2aWV3ZXIuaGFuZCwgdmlld2VyLmdyb3VwU2l6ZXMsIHN0YXRlLndpbGRSYW5rKVxuICAgICAgOiBbXTtcblxuICAgIHR5cGUgR3JvdXBMYWJlbFN0eWxlID1cbiAgICAgIHwgJ3B1cmVfc2VxJ1xuICAgICAgfCAnaW1wdXJlX3NlcSdcbiAgICAgIHwgJ3NldCdcbiAgICAgIHwgJ2pva2VycydcbiAgICAgIHwgJ2dyb3VwJ1xuICAgICAgfCAndW5ncm91cGVkJztcblxuICAgIGludGVyZmFjZSBHcm91cExhYmVsSW5mbyB7XG4gICAgICByb3c6IDAgfCAxIHwgMjtcbiAgICAgIGxlZnRYOiBudW1iZXI7XG4gICAgICByaWdodFg6IG51bWJlcjtcbiAgICAgIG1pblk6IG51bWJlcjtcbiAgICAgIGZ1bGxMYWJlbDogc3RyaW5nO1xuICAgICAgc2hvcnRMYWJlbDogc3RyaW5nO1xuICAgICAgc3R5bGU6IEdyb3VwTGFiZWxTdHlsZTtcbiAgICB9XG5cbiAgICBjb25zdCBsYWJlbHNCeVJvdzogW0dyb3VwTGFiZWxJbmZvW10sIEdyb3VwTGFiZWxJbmZvW10sIEdyb3VwTGFiZWxJbmZvW11dID0gW1xuICAgICAgW10sXG4gICAgICBbXSxcbiAgICAgIFtdLFxuICAgIF07XG5cbiAgICBpZiAobG9naWNhbEdyb3Vwcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBzbG90c0J5R3JvdXAgPSBuZXcgTWFwPG51bWJlciwgSGFuZENhcmRTbG90W10+KCk7XG4gICAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5oYW5kU2xvdHMpIHtcbiAgICAgICAgbGV0IGxpc3QgPSBzbG90c0J5R3JvdXAuZ2V0KHNsb3QuZ3JvdXBJbmRleCk7XG4gICAgICAgIGlmICghbGlzdCkge1xuICAgICAgICAgIGxpc3QgPSBbXTtcbiAgICAgICAgICBzbG90c0J5R3JvdXAuc2V0KHNsb3QuZ3JvdXBJbmRleCwgbGlzdCk7XG4gICAgICAgIH1cbiAgICAgICAgbGlzdC5wdXNoKHNsb3QpO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGxldCBnaSA9IDA7IGdpIDwgbG9naWNhbEdyb3Vwcy5sZW5ndGg7IGdpKyspIHtcbiAgICAgICAgY29uc3QgY2FyZHMgPSBsb2dpY2FsR3JvdXBzW2dpXTtcbiAgICAgICAgY29uc3QgZ1Nsb3RzID0gc2xvdHNCeUdyb3VwLmdldChnaSk7XG4gICAgICAgIGlmICghZ1Nsb3RzIHx8IGdTbG90cy5sZW5ndGggPT09IDApIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGFsbFdpbGQgPVxuICAgICAgICAgIGNhcmRzLmxlbmd0aCA+PSAxICYmIGNhcmRzLmV2ZXJ5KChjKSA9PiBpc1dpbGRDYXJkKGMsIHN0YXRlLndpbGRSYW5rKSk7XG4gICAgICAgIGNvbnN0IGNscyA9IGNsYXNzaWZ5R3JvdXAoY2FyZHMsIHN0YXRlLndpbGRSYW5rKTtcblxuICAgICAgICBsZXQgZnVsbExhYmVsID0gJyc7XG4gICAgICAgIGxldCBzaG9ydExhYmVsID0gJyc7XG4gICAgICAgIGxldCBzdHlsZTogR3JvdXBMYWJlbFN0eWxlID0gJ2dyb3VwJztcblxuICAgICAgICBpZiAoYWxsV2lsZCkge1xuICAgICAgICAgIHN0eWxlID0gJ2pva2Vycyc7XG4gICAgICAgICAgZnVsbExhYmVsID0gY2FyZHMubGVuZ3RoID09PSAxID8gJ0pva2VyJyA6ICdKb2tlcnMnO1xuICAgICAgICAgIHNob3J0TGFiZWwgPSBmdWxsTGFiZWw7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xzLnR5cGUgPT09ICdwdXJlX3NlcScpIHtcbiAgICAgICAgICBzdHlsZSA9ICdwdXJlX3NlcSc7XG4gICAgICAgICAgZnVsbExhYmVsID0gJ1B1cmUgU2VxdWVuY2UnO1xuICAgICAgICAgIHNob3J0TGFiZWwgPSAnUHVyZSBTZXEnO1xuICAgICAgICB9IGVsc2UgaWYgKGNscy50eXBlID09PSAnaW1wdXJlX3NlcScpIHtcbiAgICAgICAgICBzdHlsZSA9ICdpbXB1cmVfc2VxJztcbiAgICAgICAgICBmdWxsTGFiZWwgPSAnU2VxdWVuY2UnO1xuICAgICAgICAgIHNob3J0TGFiZWwgPSAnU2VxJztcbiAgICAgICAgfSBlbHNlIGlmIChjbHMudHlwZSA9PT0gJ3NldCcpIHtcbiAgICAgICAgICBzdHlsZSA9ICdzZXQnO1xuICAgICAgICAgIGZ1bGxMYWJlbCA9IGNhcmRzLmxlbmd0aCA9PT0gMyA/ICdUcmlwbGUnIDogJ1NldCc7XG4gICAgICAgICAgc2hvcnRMYWJlbCA9ICdTZXQnO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChsb2dpY2FsR3JvdXBzLmxlbmd0aCA9PT0gMSkgY29udGludWU7XG4gICAgICAgICAgaWYgKGdpID09PSBsb2dpY2FsR3JvdXBzLmxlbmd0aCAtIDEpIHtcbiAgICAgICAgICAgIHN0eWxlID0gJ3VuZ3JvdXBlZCc7XG4gICAgICAgICAgICBmdWxsTGFiZWwgPSAnVW5ncm91cGVkJztcbiAgICAgICAgICAgIHNob3J0TGFiZWwgPSAnVW5ncm91cGVkJztcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc3R5bGUgPSAnZ3JvdXAnO1xuICAgICAgICAgICAgZnVsbExhYmVsID0gJ0dyb3VwJztcbiAgICAgICAgICAgIHNob3J0TGFiZWwgPSAnR3JvdXAnO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEFuY2hvciBsYWJlbCBvbiB0aGUgZmlyc3Qgcm93IHdoZXJlIHRoaXMgZ3JvdXAgYXBwZWFyc1xuICAgICAgICBsZXQgZmlyc3RSb3cgPSBnU2xvdHNbMF0ucm93O1xuICAgICAgICBmb3IgKGNvbnN0IHMgb2YgZ1Nsb3RzKSB7XG4gICAgICAgICAgaWYgKHMucm93IDwgZmlyc3RSb3cpIGZpcnN0Um93ID0gcy5yb3c7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgcm93U2xvdHMgPSBnU2xvdHMuZmlsdGVyKChzKSA9PiBzLnJvdyA9PT0gZmlyc3RSb3cpO1xuICAgICAgICBsZXQgbGVmdFggPSByb3dTbG90c1swXS54O1xuICAgICAgICBsZXQgcmlnaHRYID0gcm93U2xvdHNbMF0ueCArIHJvd1Nsb3RzWzBdLnc7XG4gICAgICAgIGxldCBtaW5ZID0gcm93U2xvdHNbMF0ueTtcbiAgICAgICAgZm9yIChjb25zdCBzIG9mIHJvd1Nsb3RzKSB7XG4gICAgICAgICAgaWYgKHMueCA8IGxlZnRYKSBsZWZ0WCA9IHMueDtcbiAgICAgICAgICBpZiAocy54ICsgcy53ID4gcmlnaHRYKSByaWdodFggPSBzLnggKyBzLnc7XG4gICAgICAgICAgaWYgKHMueSA8IG1pblkpIG1pblkgPSBzLnk7XG4gICAgICAgIH1cblxuICAgICAgICBsYWJlbHNCeVJvd1tmaXJzdFJvd10ucHVzaCh7XG4gICAgICAgICAgcm93OiBmaXJzdFJvdyxcbiAgICAgICAgICBsZWZ0WCxcbiAgICAgICAgICByaWdodFgsXG4gICAgICAgICAgbWluWSxcbiAgICAgICAgICBmdWxsTGFiZWwsXG4gICAgICAgICAgc2hvcnRMYWJlbCxcbiAgICAgICAgICBzdHlsZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZHJhd1Jvd0dyb3VwTGFiZWxzID0gKHJvdzogMCB8IDEgfCAyKSA9PiB7XG4gICAgICBjb25zdCBpdGVtcyA9IFsuLi5sYWJlbHNCeVJvd1tyb3ddXS5zb3J0KChhLCBiKSA9PiBhLmxlZnRYIC0gYi5sZWZ0WCk7XG4gICAgICBpZiAoaXRlbXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHBhbGV0dGU6IFJlY29yZDxcbiAgICAgICAgR3JvdXBMYWJlbFN0eWxlLFxuICAgICAgICB7IGJnOiBzdHJpbmc7IGJvcmRlcjogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfVxuICAgICAgPiA9IHtcbiAgICAgICAgcHVyZV9zZXE6IHtcbiAgICAgICAgICBiZzogJ3JnYmEoOSwgNDQsIDI3LCAwLjkpJyxcbiAgICAgICAgICBib3JkZXI6ICdyZ2JhKDY2LCAyMzIsIDE1OCwgMC44MiknLFxuICAgICAgICAgIHRleHQ6ICcjYTlmZmQ4JyxcbiAgICAgICAgfSxcbiAgICAgICAgaW1wdXJlX3NlcToge1xuICAgICAgICAgIGJnOiAncmdiYSgxMSwgMzgsIDU2LCAwLjkpJyxcbiAgICAgICAgICBib3JkZXI6ICdyZ2JhKDEwNCwgMjAyLCAyNTUsIDAuODIpJyxcbiAgICAgICAgICB0ZXh0OiAnI2MyZThmZicsXG4gICAgICAgIH0sXG4gICAgICAgIHNldDoge1xuICAgICAgICAgIGJnOiAncmdiYSg0MiwgMjIsIDYyLCAwLjkpJyxcbiAgICAgICAgICBib3JkZXI6ICdyZ2JhKDIxMiwgMTYwLCAyNTUsIDAuODIpJyxcbiAgICAgICAgICB0ZXh0OiAnI2ViZDBmZicsXG4gICAgICAgIH0sXG4gICAgICAgIGpva2Vyczoge1xuICAgICAgICAgIGJnOiAncmdiYSg1NCwgMzYsIDcsIDAuOTIpJyxcbiAgICAgICAgICBib3JkZXI6ICdyZ2JhKDI0NCwgMjAyLCA5NiwgMC44OCknLFxuICAgICAgICAgIHRleHQ6ICcjZmZlOGEzJyxcbiAgICAgICAgfSxcbiAgICAgICAgZ3JvdXA6IHtcbiAgICAgICAgICBiZzogJ3JnYmEoMTAsIDM0LCAyMiwgMC44NiknLFxuICAgICAgICAgIGJvcmRlcjogJ3JnYmEoMjIwLCAyMzAsIDE5MCwgMC40NSknLFxuICAgICAgICAgIHRleHQ6ICcjZGRlOWRmJyxcbiAgICAgICAgfSxcbiAgICAgICAgdW5ncm91cGVkOiB7XG4gICAgICAgICAgYmc6ICdyZ2JhKDcsIDI2LCAxNiwgMC43OCknLFxuICAgICAgICAgIGJvcmRlcjogJ3JnYmEoMTk1LCAyMTQsIDIwMCwgMC4zKScsXG4gICAgICAgICAgdGV4dDogJyNiNmNiYmQnLFxuICAgICAgICB9LFxuICAgICAgfTtcblxuICAgICAgY29uc3QgZm9udFNpemUgPSB0aGlzLndpZHRoIDwgNDMwID8gOS41IDogMTAuNTtcbiAgICAgIGNvbnN0IHBpbGxIID0gdGhpcy53aWR0aCA8IDQzMCA/IDE1IDogMTY7XG4gICAgICBjb25zdCByb3dCYXNlWSA9IHRoaXMuaGFuZFJvd0Jhc2VZc1tyb3ddID8/IGl0ZW1zWzBdLm1pblk7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtmb250U2l6ZX1weCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcblxuICAgICAgbGV0IHByZXZSaWdodCA9IC1JbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgaW5mbyBvZiBpdGVtcykge1xuICAgICAgICBjb25zdCBzcGFuVyA9IE1hdGgubWF4KDQwLCBpbmZvLnJpZ2h0WCAtIGluZm8ubGVmdFgpO1xuICAgICAgICBjb25zdCBmdWxsVyA9IGN0eC5tZWFzdXJlVGV4dChpbmZvLmZ1bGxMYWJlbCkud2lkdGg7XG4gICAgICAgIGNvbnN0IGxhYmVsVGV4dCA9XG4gICAgICAgICAgZnVsbFcgKyAxMiA8PSBzcGFuVyArIDQgPyBpbmZvLmZ1bGxMYWJlbCA6IGluZm8uc2hvcnRMYWJlbDtcbiAgICAgICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWxUZXh0KS53aWR0aDtcbiAgICAgICAgY29uc3QgcGlsbFcgPSBNYXRoLm1heCgzNiwgTWF0aC5taW4oc3BhblcgKyA2LCB0ZXh0VyArIDEyKSk7XG5cbiAgICAgICAgbGV0IGN4ID0gKGluZm8ubGVmdFggKyBpbmZvLnJpZ2h0WCkgKiAwLjU7XG4gICAgICAgIGxldCBweCA9IGN4IC0gcGlsbFcgKiAwLjU7XG4gICAgICAgIGlmIChweCA8IHByZXZSaWdodCArIDQpIHtcbiAgICAgICAgICBweCA9IHByZXZSaWdodCArIDQ7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHB4ICsgcGlsbFcgPiB0aGlzLndpZHRoIC0gNikge1xuICAgICAgICAgIHB4ID0gdGhpcy53aWR0aCAtIDYgLSBwaWxsVztcbiAgICAgICAgfVxuICAgICAgICBpZiAocHggPCA2KSBweCA9IDY7XG4gICAgICAgIHByZXZSaWdodCA9IHB4ICsgcGlsbFc7XG5cbiAgICAgICAgY29uc3QgYm90dG9tWSA9IHJvdyA9PT0gMCA/IGluZm8ubWluWSAtIDQgOiByb3dCYXNlWSAtIDI7XG4gICAgICAgIGNvbnN0IHB5ID0gYm90dG9tWSAtIHBpbGxIO1xuICAgICAgICBjb25zdCBjb2xvcnMgPSBwYWxldHRlW2luZm8uc3R5bGVdO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcnMuYmc7XG4gICAgICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIHB4LCBweSwgcGlsbFcsIHBpbGxILCBwaWxsSCAqIDAuNSk7XG4gICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3JzLmJvcmRlcjtcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICBjdHguZmlsbFN0eWxlID0gY29sb3JzLnRleHQ7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbFRleHQsIHB4ICsgcGlsbFcgKiAwLjUsIHB5ICsgcGlsbEggKiAwLjUgKyAwLjUpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9O1xuXG4gICAgLy8gRHJhdyBjb21wYWN0IGhhbmQgcG9pbnRzIGJhZGdlIGNsZWFubHkgY2VudGVyZWQgYWJvdmUgdGhlIDMtcm93IGhhbmRcbiAgICB0aGlzLmRyYXdIYW5kUG9pbnRzQmFkZ2UoY3R4LCBzdGF0ZSk7XG5cbiAgICAvLyBEcmF3IHJvdyBieSByb3c6IHJvdyAwIGxhYmVscyAmIGNhcmRzLCByb3cgMSBsYWJlbHMgJiBjYXJkcywgcm93IDIgbGFiZWxzICYgY2FyZHNcbiAgICBsZXQgZHJhZ2dlZFNsb3Q6IEhhbmRDYXJkU2xvdCB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3Qgcm93IG9mIFswLCAxLCAyXSBhcyBjb25zdCkge1xuICAgICAgZHJhd1Jvd0dyb3VwTGFiZWxzKHJvdyk7XG5cbiAgICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmhhbmRTbG90cykge1xuICAgICAgICBpZiAoc2xvdC5yb3cgIT09IHJvdykgY29udGludWU7XG4gICAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmcgJiYgc2xvdC5jYXJkLmlkID09PSB0aGlzLnByZXNzZWRDYXJkSWQpIHtcbiAgICAgICAgICBkcmFnZ2VkU2xvdCA9IHNsb3Q7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCB2aXMgPSB0aGlzLmNhcmRWaXN1YWxzLmdldChzbG90LmNhcmQuaWQpO1xuICAgICAgICBsZXQgZHJhd1ggPSB2aXMgPyB2aXMueCA6IHNsb3QueDtcbiAgICAgICAgY29uc3QgZHJhd1kgPSB2aXMgPyB2aXMueSA6IHNsb3QueTtcbiAgICAgICAgY29uc3Qgc2NhbGUgPSB2aXMgPyB2aXMuc2NhbGUgOiAxO1xuXG4gICAgICAgIGlmICh0aGlzLnNoYWtlQ2FyZElkID09PSBzbG90LmNhcmQuaWQgJiYgdGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgICAgIGRyYXdYICs9IE1hdGguc2luKHRoaXMuc2hha2VUaW1lciAqIDQ4KSAqIDY7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBpc01lbGRlZCA9IHN0YXRlLm1lbGRlZENhcmRJZHMuaGFzKHNsb3QuY2FyZC5pZCk7XG4gICAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBzdGF0ZS5zZWxlY3RlZENhcmRJZHMuaGFzKHNsb3QuY2FyZC5pZCk7XG4gICAgICAgIGNvbnN0IGlzSG92ZXJlZCA9ICF0aGlzLmlzRHJhZ2dpbmcgJiYgc2xvdC5jYXJkLmlkID09PSB0aGlzLmhvdmVyZWRDYXJkSWQ7XG4gICAgICAgIGNvbnN0IGlzU25hcHBlZFB1bHNlID1cbiAgICAgICAgICBzbG90LmNhcmQuaWQgPT09IHRoaXMuc25hcHBlZENhcmRJZCAmJiB0aGlzLnNuYXBwZWRDYXJkVGltZXIgPiAwO1xuXG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoZHJhd1ggKyBzbG90LncgKiAwLjUsIGRyYXdZICsgc2xvdC5oICogMC41KTtcbiAgICAgICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG5cbiAgICAgICAgaWYgKGlzU25hcHBlZFB1bHNlKSB7XG4gICAgICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMudGltZSAqIDEyKTtcbiAgICAgICAgICBjb25zdCBmYWRlID0gTWF0aC5taW4oMSwgdGhpcy5zbmFwcGVkQ2FyZFRpbWVyIC8gMC40NSk7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSB0aGlzLnNuYXBwZWRDYXJkSXNNZWxkXG4gICAgICAgICAgICA/IGByZ2JhKDgyLCAyNDIsIDE2OCwgJHtwdWxzZSAqIGZhZGV9KWBcbiAgICAgICAgICAgIDogYHJnYmEoMjU1LCAyMjQsIDExNSwgJHtwdWxzZSAqIGZhZGV9KWA7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgICAgICBjdHguc2hhZG93Q29sb3IgPSB0aGlzLnNuYXBwZWRDYXJkSXNNZWxkXG4gICAgICAgICAgICA/IGByZ2JhKDgyLCAyNDIsIDE2OCwgJHswLjg1ICogZmFkZX0pYFxuICAgICAgICAgICAgOiBgcmdiYSgyNTUsIDIyNCwgMTE1LCAkezAuOCAqIGZhZGV9KWA7XG4gICAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICAgICAgICB0aGlzLnJvdW5kUmVjdFBhdGgoXG4gICAgICAgICAgICBjdHgsXG4gICAgICAgICAgICAtc2xvdC53ICogMC41IC0gMyxcbiAgICAgICAgICAgIC1zbG90LmggKiAwLjUgLSAzLFxuICAgICAgICAgICAgc2xvdC53ICsgNixcbiAgICAgICAgICAgIHNsb3QuaCArIDYsXG4gICAgICAgICAgICBNYXRoLm1heCg3LCBNYXRoLnJvdW5kKHNsb3QudyAqIDAuMTEpKVxuICAgICAgICAgICk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmRyYXdDYXJkRmFjZShcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgLXNsb3QudyAqIDAuNSxcbiAgICAgICAgICAtc2xvdC5oICogMC41LFxuICAgICAgICAgIHNsb3QudyxcbiAgICAgICAgICBzbG90LmgsXG4gICAgICAgICAgc2xvdC5jYXJkLFxuICAgICAgICAgIHN0YXRlLndpbGRSYW5rLFxuICAgICAgICAgIGlzTWVsZGVkLFxuICAgICAgICAgIGlzSG92ZXJlZCxcbiAgICAgICAgICBpc1NlbGVjdGVkXG4gICAgICAgICk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBzbmFwIHRhcmdldCBncm91cCBoaWdobGlnaHQsIGV4YWN0IGluc2VydGlvbiBzbG90IGluZGljYXRvciwgYW5kIGZsb2F0aW5nIGRyYWdnZWQgY2FyZCBvbiB0b3BcbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nICYmIGRyYWdnZWRTbG90KSB7XG4gICAgICBpZiAodGhpcy5kcm9wU25hcEdyb3VwSW5kZXggPj0gMCkge1xuICAgICAgICB0aGlzLmRyYXdEcmFnU25hcEhpZ2hsaWdodChjdHgsIGRyYWdnZWRTbG90LmNhcmQuaWQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZHJvcFNob3dTbG90SW5kaWNhdG9yICYmIHRoaXMuZHJvcFRhcmdldEluZGV4ID49IDApIHtcbiAgICAgICAgdGhpcy5kcmF3RHJhZ0luc2VydGlvbkluZGljYXRvcihjdHgpO1xuICAgICAgfVxuXG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC45O1xuICAgICAgY3R4LnRyYW5zbGF0ZSh0aGlzLnBvaW50ZXJYLCB0aGlzLnBvaW50ZXJZIC0gMjQpO1xuICAgICAgY3R4LnJvdGF0ZSgwLjAzNSk7XG4gICAgICBjdHguc2NhbGUoMS4wNiwgMS4wNik7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLCAwLCAwLCAwLjUpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTY7XG4gICAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDg7XG4gICAgICB0aGlzLmRyYXdDYXJkRmFjZShcbiAgICAgICAgY3R4LFxuICAgICAgICAtZHJhZ2dlZFNsb3QudyAqIDAuNSxcbiAgICAgICAgLWRyYWdnZWRTbG90LmggKiAwLjUsXG4gICAgICAgIGRyYWdnZWRTbG90LncsXG4gICAgICAgIGRyYWdnZWRTbG90LmgsXG4gICAgICAgIGRyYWdnZWRTbG90LmNhcmQsXG4gICAgICAgIHN0YXRlLndpbGRSYW5rLFxuICAgICAgICB0cnVlLFxuICAgICAgICB0cnVlXG4gICAgICApO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdIYW5kUG9pbnRzQmFkZ2UoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgc3RhdGU6IFRhYmxlUmVuZGVyU3RhdGVcbiAgKTogdm9pZCB7XG4gICAgaWYgKCFzdGF0ZS5ldmFsdWF0aW9uIHx8IHRoaXMuaGFuZFNsb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHRzID0gc3RhdGUuZXZhbHVhdGlvbi5jYXBwZWRQb2ludHM7XG4gICAgY29uc3QgaXNaZXJvID0gcHRzID09PSAwO1xuICAgIGNvbnN0IGxhYmVsID0gaXNaZXJvID8gJ1BvaW50czogMCBcdTI2MDUnIDogYFBvaW50czogJHtwdHN9YDtcblxuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMud2lkdGggPCA0MzA7XG4gICAgY29uc3QgZm9udFNpemUgPSBpc0NvbXBhY3QgPyAxMSA6IDEyO1xuICAgIGNvbnN0IHBpbGxIID0gaXNDb21wYWN0ID8gMjAgOiAyMjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Zm9udFNpemV9cHggXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZmA7XG4gICAgY29uc3QgdGV4dFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5yb3VuZCh0ZXh0VyArIDIwKTtcbiAgICBjb25zdCBweCA9IE1hdGgucm91bmQoKHRoaXMud2lkdGggLSBwaWxsVykgKiAwLjUpO1xuICAgIGNvbnN0IHB5ID0gTWF0aC5yb3VuZCh0aGlzLnBvaW50c0JhZGdlQm90dG9tWSAtIHBpbGxIKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1plcm9cbiAgICAgID8gJ3JnYmEoMTAsIDUwLCAzMiwgMC45MiknXG4gICAgICA6ICdyZ2JhKDcsIDI5LCAxOCwgMC44OCknO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuMzIpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSAyO1xuICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIHB4LCBweSwgcGlsbFcsIHBpbGxILCBwaWxsSCAqIDAuNSk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnNoYWRvd09mZnNldFkgPSAwO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNaZXJvXG4gICAgICA/ICdyZ2JhKDY2LCAyMzIsIDE1OCwgMC44NSknXG4gICAgICA6ICdyZ2JhKDIzMiwgMTk0LCAxMDIsIDAuNTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS4yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpc1plcm8gPyAnI2E5ZmZkOCcgOiAnI2ZiZTI5Yic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQobGFiZWwsIHB4ICsgcGlsbFcgKiAwLjUsIHB5ICsgcGlsbEggKiAwLjUgKyAwLjUpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFnSW5zZXJ0aW9uSW5kaWNhdG9yKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgaXNNZWxkID0gdGhpcy5kcm9wU25hcElzVmFsaWRNZWxkO1xuICAgIGNvbnN0IHB1bHNlID0gMC43NSArIDAuMjUgKiBNYXRoLnNpbih0aGlzLnRpbWUgKiAxMCk7XG4gICAgY29uc3QgaXggPSBNYXRoLm1heCgxMCwgTWF0aC5taW4odGhpcy53aWR0aCAtIDEwLCB0aGlzLmRyb3BJbmRpY2F0b3JYKSk7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuZHJvcEluZGljYXRvclkgLSAxMDtcbiAgICBjb25zdCBib3RZID0gdGhpcy5kcm9wSW5kaWNhdG9yWSArIHRoaXMuZHJvcEluZGljYXRvckggKyA2O1xuICAgIGNvbnN0IHNsb3RIID0gTWF0aC5tYXgoMjQsIGJvdFkgLSB0b3BZKTtcblxuICAgIGN0eC5zYXZlKCk7XG5cbiAgICAvLyAxLiBTb2Z0IHZlcnRpY2FsIGx1bWlub3VzIGRyb3Atc2xvdCBiYW5kIGJldHdlZW4gdGhlIHBhcnRlZCBjYXJkc1xuICAgIGNvbnN0IGJhbmRXID0gMjI7XG4gICAgY29uc3QgYmFuZEdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoaXggLSBiYW5kVyAqIDAuNSwgdG9wWSwgaXggKyBiYW5kVyAqIDAuNSwgdG9wWSk7XG4gICAgaWYgKGlzTWVsZCkge1xuICAgICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDgyLCAyNDIsIDE2OCwgMCknKTtcbiAgICAgIGJhbmRHcmFkLmFkZENvbG9yU3RvcCgwLjUsIGByZ2JhKDgyLCAyNDIsIDE2OCwgJHswLjQyICogcHVsc2V9KWApO1xuICAgICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgyLCAyNDIsIDE2OCwgMCknKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYmFuZEdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjE2LCAxMDcsIDApJyk7XG4gICAgICBiYW5kR3JhZC5hZGRDb2xvclN0b3AoMC41LCBgcmdiYSgyNTUsIDIyNCwgMTIwLCAkezAuNDIgKiBwdWxzZX0pYCk7XG4gICAgICBiYW5kR3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMTYsIDEwNywgMCknKTtcbiAgICB9XG4gICAgY3R4LmZpbGxTdHlsZSA9IGJhbmRHcmFkO1xuICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIGl4IC0gYmFuZFcgKiAwLjUsIHRvcFksIGJhbmRXLCBzbG90SCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICAvLyAyLiBDcmlzcCBnbG93aW5nIHZlcnRpY2FsIGluc2VydGlvbiBiYXJcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01lbGRcbiAgICAgID8gYHJnYmEoMTIwLCAyNTUsIDE5NCwgJHswLjk2ICogcHVsc2V9KWBcbiAgICAgIDogYHJnYmEoMjU1LCAyMzYsIDE0NSwgJHswLjk2ICogcHVsc2V9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGlzTWVsZFxuICAgICAgPyAncmdiYSg2NiwgMjMyLCAxNTgsIDAuOTUpJ1xuICAgICAgOiAncmdiYSgyNTUsIDIxNiwgMTA3LCAwLjk1KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNDtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhpeCwgdG9wWSArIDIpO1xuICAgIGN0eC5saW5lVG8oaXgsIGJvdFkgLSAyKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyAzLiBUb3AgZG93bndhcmQtcG9pbnRpbmcgY2FyZXQgJiBib3R0b20gdXB3YXJkLXBvaW50aW5nIGNhcmV0IG1hcmtpbmcgdGhlIGV4YWN0IHNsb3RcbiAgICBjb25zdCBjYXJldEhhbGZXID0gNy41O1xuICAgIGNvbnN0IGNhcmV0SCA9IDg7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzTWVsZCA/ICcjYzRmZmU0JyA6ICcjZmZmNmM4JztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc01lbGQgPyAnIzBhM2QyNCcgOiAnIzRhMzIwNCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgLy8gVG9wIGNhcmV0IChwb2ludGluZyBkb3duIGludG8gdGhlIGdhcClcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhpeCwgdG9wWSArIDIpO1xuICAgIGN0eC5saW5lVG8oaXggLSBjYXJldEhhbGZXLCB0b3BZIC0gY2FyZXRIKTtcbiAgICBjdHgubGluZVRvKGl4ICsgY2FyZXRIYWxmVywgdG9wWSAtIGNhcmV0SCk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQm90dG9tIGNhcmV0IChwb2ludGluZyB1cCBpbnRvIHRoZSBnYXApXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oaXgsIGJvdFkgLSAyKTtcbiAgICBjdHgubGluZVRvKGl4IC0gY2FyZXRIYWxmVywgYm90WSArIGNhcmV0SCk7XG4gICAgY3R4LmxpbmVUbyhpeCArIGNhcmV0SGFsZlcsIGJvdFkgKyBjYXJldEgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFnU25hcEhpZ2hsaWdodChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBkcmFnZ2VkQ2FyZElkOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0U2xvdHMgPSB0aGlzLmhhbmRTbG90cy5maWx0ZXIoXG4gICAgICAocykgPT5cbiAgICAgICAgcy5ncm91cEluZGV4ID09PSB0aGlzLmRyb3BTbmFwR3JvdXBJbmRleCAmJiBzLmNhcmQuaWQgIT09IGRyYWdnZWRDYXJkSWRcbiAgICApO1xuICAgIGlmICh0YXJnZXRTbG90cy5sZW5ndGggPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IGZpcnN0Um93ID0gdGFyZ2V0U2xvdHNbMF0ucm93O1xuICAgIGNvbnN0IHJvd1Nsb3RzID0gdGFyZ2V0U2xvdHMuZmlsdGVyKChzKSA9PiBzLnJvdyA9PT0gZmlyc3RSb3cpO1xuICAgIGxldCBtaW5YID0gcm93U2xvdHNbMF0ueDtcbiAgICBsZXQgbWF4WCA9IHJvd1Nsb3RzWzBdLnggKyByb3dTbG90c1swXS53O1xuICAgIGxldCBtaW5ZID0gcm93U2xvdHNbMF0ueTtcbiAgICBsZXQgbWF4WSA9IHJvd1Nsb3RzWzBdLnkgKyByb3dTbG90c1swXS5oO1xuICAgIGZvciAoY29uc3QgcyBvZiByb3dTbG90cykge1xuICAgICAgaWYgKHMueCA8IG1pblgpIG1pblggPSBzLng7XG4gICAgICBpZiAocy54ICsgcy53ID4gbWF4WCkgbWF4WCA9IHMueCArIHMudztcbiAgICAgIGlmIChzLnkgPCBtaW5ZKSBtaW5ZID0gcy55O1xuICAgICAgaWYgKHMueSArIHMuaCA+IG1heFkpIG1heFkgPSBzLnkgKyBzLmg7XG4gICAgfVxuXG4gICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZSAqIDkpO1xuICAgIGNvbnN0IHBhZCA9IDU7XG4gICAgY29uc3QgaXNNZWxkID0gdGhpcy5kcm9wU25hcElzVmFsaWRNZWxkO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gaXNNZWxkXG4gICAgICA/IGByZ2JhKDU5LCAyMjcsIDE1MSwgJHswLjE0ICogcHVsc2V9KWBcbiAgICAgIDogYHJnYmEoMjU1LCAyMTYsIDEwNywgJHswLjEyICogcHVsc2V9KWA7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gaXNNZWxkXG4gICAgICA/IGByZ2JhKDgyLCAyNDIsIDE2OCwgJHswLjg4ICogcHVsc2V9KWBcbiAgICAgIDogYHJnYmEoMjU1LCAyMTYsIDEwNywgJHswLjgyICogcHVsc2V9KWA7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gaXNNZWxkXG4gICAgICA/ICdyZ2JhKDY2LCAyMzIsIDE1OCwgMC44NSknXG4gICAgICA6ICdyZ2JhKDI1NSwgMjE2LCAxMDcsIDAuNzUpJztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDE0O1xuICAgIHRoaXMucm91bmRSZWN0UGF0aChcbiAgICAgIGN0eCxcbiAgICAgIG1pblggLSBwYWQsXG4gICAgICBtaW5ZIC0gcGFkLFxuICAgICAgbWF4WCAtIG1pblggKyBwYWQgKiAyLFxuICAgICAgbWF4WSAtIG1pblkgKyBwYWQgKiAyLFxuICAgICAgMTFcbiAgICApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgaWYgKHRoaXMuZHJvcFNuYXBMYWJlbCkge1xuICAgICAgY29uc3QgYmFkZ2VUZXh0ID0gaXNNZWxkXG4gICAgICAgID8gYFx1MjcxMyBTbmFwIHRvICR7dGhpcy5kcm9wU25hcExhYmVsfWBcbiAgICAgICAgOiB0aGlzLmRyb3BTbmFwTGFiZWw7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDY7XG4gICAgICBjdHguZm9udCA9ICc3MDAgMTFweCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJztcbiAgICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGJhZGdlVGV4dCkud2lkdGg7XG4gICAgICBjb25zdCBidyA9IHR3ICsgMTY7XG4gICAgICBjb25zdCBiaCA9IDIwO1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1heChcbiAgICAgICAgOCxcbiAgICAgICAgTWF0aC5taW4odGhpcy53aWR0aCAtIDggLSBidywgKG1pblggKyBtYXhYKSAqIDAuNSAtIGJ3ICogMC41KVxuICAgICAgKTtcbiAgICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoOCwgbWluWSAtIHBhZCAtIGJoIC0gNSk7XG5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpc01lbGQgPyAncmdiYSg5LCA1MiwgMzIsIDAuOTYpJyA6ICdyZ2JhKDQyLCAzMiwgOCwgMC45NSknO1xuICAgICAgdGhpcy5yb3VuZFJlY3RQYXRoKGN0eCwgYngsIGJ5LCBidywgYmgsIGJoICogMC41KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNNZWxkID8gJyNhOWZmZDgnIDogJyNmZmU4YTMnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KGJhZGdlVGV4dCwgYnggKyBidyAqIDAuNSwgYnkgKyBiaCAqIDAuNSArIDAuNSk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGbHlpbmdDYXJkcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgd2lsZFJhbms6IFJhbmspOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbHlpbmdDYXJkcykge1xuICAgICAgY29uc3QgcCA9IE1hdGgubWluKDEsIGYudCAvIGYuZHVyYXRpb24pO1xuICAgICAgY29uc3QgZWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gcCwgMyk7XG4gICAgICBjb25zdCB4ID0gZi5mcm9tWCArIChmLnRvWCAtIGYuZnJvbVgpICogZWFzZTtcbiAgICAgIGNvbnN0IHkgPVxuICAgICAgICBmLmZyb21ZICsgKGYudG9ZIC0gZi5mcm9tWSkgKiBlYXNlIC0gTWF0aC5zaW4ocCAqIE1hdGguUEkpICogMzI7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gJ3JnYmEoMCwwLDAsMC40MiknO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMjtcbiAgICAgIGlmIChmLmNhcmQpIHtcbiAgICAgICAgdGhpcy5kcmF3Q2FyZEZhY2UoXG4gICAgICAgICAgY3R4LFxuICAgICAgICAgIC1mLncgKiAwLjUsXG4gICAgICAgICAgLWYuaCAqIDAuNSxcbiAgICAgICAgICBmLncsXG4gICAgICAgICAgZi5oLFxuICAgICAgICAgIGYuY2FyZCxcbiAgICAgICAgICB3aWxkUmFuayxcbiAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmF3Q2FyZEJhY2soY3R4LCAtZi53ICogMC41LCAtZi5oICogMC41LCBmLncsIGYuaCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhcnRpY2xlcyhjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRCYWNrKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB3aXRoU2hhZG93OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgaWYgKHdpdGhTaGFkb3cpIHtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsIDAsIDAsIDAuMzUpJztcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gNjtcbiAgICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMjtcbiAgICB9XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5tYXgoNSwgTWF0aC5yb3VuZCh3ICogMC4wOTUpKTtcbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCB4LCB5LCB3LCBoLCByYWRpdXMpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhZjhmMic7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICBpZiAodGhpcy5jYXJkQmFja0xvYWRlZCkge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIHRoaXMucm91bmRSZWN0UGF0aChjdHgsIHgsIHksIHcsIGgsIHJhZGl1cyk7XG4gICAgICBjdHguY2xpcCgpO1xuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmNhcmRCYWNrSW1nLCB4LCB5LCB3LCBoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzEyMWMzYSc7XG4gICAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCB4ICsgMywgeSArIDMsIHcgLSA2LCBoIC0gNiwgTWF0aC5tYXgoMywgcmFkaXVzIC0gMikpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzhhMzU0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDIwLCAyNiwgNDAsIDAuMzIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCB4LCB5LCB3LCBoLCByYWRpdXMpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZEZhY2UoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGNhcmQ6IENhcmQsXG4gICAgd2lsZFJhbms6IFJhbmssXG4gICAgZ29sZEhpZ2hsaWdodDogYm9vbGVhbixcbiAgICBob3ZlcmVkOiBib29sZWFuLFxuICAgIHNlbGVjdGVkID0gZmFsc2VcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgd2lsZCA9IGlzV2lsZENhcmQoY2FyZCwgd2lsZFJhbmspO1xuICAgIGNvbnN0IGlzUmVkID0gY2FyZC5zdWl0ID09PSAnSCcgfHwgY2FyZC5zdWl0ID09PSAnRCc7XG4gICAgY29uc3QgaW5rQ29sb3IgPSBjYXJkLmlzUHJpbnRlZEpva2VyXG4gICAgICA/ICcjOWI1YTBjJ1xuICAgICAgOiBpc1JlZFxuICAgICAgICA/ICcjYzgxZTJjJ1xuICAgICAgICA6ICcjMTgxZDI2JztcblxuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDYsIE1hdGgucm91bmQodyAqIDAuMDk1KSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIC8vIENyaXNwIGRyb3Agc2hhZG93XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gc2VsZWN0ZWRcbiAgICAgID8gJ3JnYmEoMjU1LCAyMjQsIDExNSwgMC43OCknXG4gICAgICA6IGhvdmVyZWRcbiAgICAgICAgPyAncmdiYSgyNDgsIDIxMiwgMTA4LCAwLjU1KSdcbiAgICAgICAgOiAncmdiYSgwLCAwLCAwLCAwLjM0KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSBzZWxlY3RlZCA/IDE2IDogaG92ZXJlZCA/IDEwIDogNjtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IHNlbGVjdGVkID8gNiA6IGhvdmVyZWQgPyA0IDogMi41O1xuXG4gICAgLy8gQ2xlYW4gd2FybSBpdm9yeSBjYXJkIGJvZHkgKHdpdGggc3VidGxlIGx1bWlub3VzIHRpbnQgd2hlbiBzZWxlY3RlZClcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHgsIHksIHgsIHkgKyBoKTtcbiAgICBpZiAoc2VsZWN0ZWQpIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZmY4Jyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI2ZmZjZkNicpO1xuICAgIH0gZWxzZSBpZiAod2lsZCkge1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyNmZmZlZjcnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjZmJmMGQyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZWZiJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAnI2Y2ZjJlOCcpO1xuICAgIH1cbiAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICB0aGlzLnJvdW5kUmVjdFBhdGgoY3R4LCB4LCB5LCB3LCBoLCByYWRpdXMpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gRGlzdGluY3QgYnJpZ2h0IGhpZ2hsaWdodCBib3JkZXIgd2hlbiBzZWxlY3RlZCwgc29mdCBnb2xkIGJvcmRlciBmb3IgbWVsZGVkIGNhcmRzLCBvciBzdWJ0bGUgbmV1dHJhbCBlZGdlXG4gICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMi44LCB3ICogMC4wNDQpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmRmNmInO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH0gZWxzZSBpZiAoZ29sZEhpZ2hsaWdodCB8fCBob3ZlcmVkKSB7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMi4yLCB3ICogMC4wMzYpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaG92ZXJlZCA/ICcjZmZlMDdkJyA6ICcjZGZhZjM3JztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyOCwgMzIsIDM4LCAwLjIyKSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gVG9wLWxlZnQgYm9sZCByYW5rICsgc3VpdCBwaXAgKGxhcmdlIGFuZCBjcmlzcCBmb3IgMi1yb3cgb3ZlcmxhcHBlZCBoYW5kISlcbiAgICBjb25zdCBwYWRYID0geCArIE1hdGgubWF4KDQsIHcgKiAwLjA4KTtcbiAgICBjb25zdCBwYWRZID0geSArIE1hdGgubWF4KDQsIGggKiAwLjA1KTtcbiAgICBjb25zdCByYW5rRnMgPSBNYXRoLm1heCgxMywgTWF0aC5yb3VuZCh3ICogMC4yNTUpKTtcbiAgICBjb25zdCBzdWl0RnMgPSBNYXRoLm1heCgxMiwgTWF0aC5yb3VuZCh3ICogMC4yMzUpKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSBpbmtDb2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcblxuICAgIGlmIChjYXJkLmlzUHJpbnRlZEpva2VyKSB7XG4gICAgICBjdHguZm9udCA9IGA3MDAgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh3ICogMC4xOSkpfXB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KCdKS1InLCBwYWRYLCBwYWRZICsgMSk7XG4gICAgICBjdHguZm9udCA9IGAke3N1aXRGc31weCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjYwNScsIHBhZFggKyAxLCBwYWRZICsgcmFua0ZzICogMC45NCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGlzVGVuID0gY2FyZC5yYW5rID09PSAxMDtcbiAgICAgIGNvbnN0IHJGcyA9IGlzVGVuID8gTWF0aC5tYXgoMTEsIE1hdGgucm91bmQocmFua0ZzICogMC44NCkpIDogcmFua0ZzO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7ckZzfXB4IFwiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgY3R4LmZpbGxUZXh0KHJhbmtMYWJlbChjYXJkLnJhbmspLCBpc1RlbiA/IHBhZFggLSAxIDogcGFkWCwgaXNUZW4gPyBwYWRZICsgMSA6IHBhZFkpO1xuICAgICAgaWYgKGNhcmQuc3VpdCA9PT0gJ0MnKSB7XG4gICAgICAgIHRoaXMuZHJhd0NsdWJPdXRsaW5lKFxuICAgICAgICAgIGN0eCxcbiAgICAgICAgICBwYWRYICsgc3VpdEZzICogMC4zNCxcbiAgICAgICAgICBwYWRZICsgcmFua0ZzICogMC45NSArIHN1aXRGcyAqIDAuNDIsXG4gICAgICAgICAgc3VpdEZzICogMC4zNyxcbiAgICAgICAgICBpbmtDb2xvcixcbiAgICAgICAgICBNYXRoLm1heCgxLjE1LCBzdWl0RnMgKiAwLjA4MilcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN0eC5mb250ID0gYCR7c3VpdEZzfXB4IEdlb3JnaWEsIHNlcmlmYDtcbiAgICAgICAgY3R4LmZpbGxUZXh0KFNVSVRfU1lNQk9MW2NhcmQuc3VpdF0sIHBhZFgsIHBhZFkgKyByYW5rRnMgKiAwLjk1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZ29sZCBzdGFyL2Nyb3duIGluZGljYXRvciBpbiB0b3AtcmlnaHQgY29ybmVyIGZvciB3aWxkIGNhcmRzIChsaWtlIDUxMjguanBnJ3Mgc21hbGwgY3Jvd24pXG4gICAgaWYgKHdpbGQpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q0OWExZSc7XG4gICAgICBjdHguZm9udCA9IGAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHcgKiAwLjE4KSl9cHggR2VvcmdpYSwgc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ3RvcCc7XG4gICAgICBjdHguZmlsbFRleHQoJ1x1MjYwNScsIHggKyB3IC0gTWF0aC5tYXgoNCwgdyAqIDAuMDgpLCBwYWRZKTtcbiAgICB9XG5cbiAgICAvLyBMYXJnZSwgY2xlYW4gY2VudGVyIHN1aXQgcGlwIChtYXRjaGluZyA1MTI4LmpwZylcbiAgICBjb25zdCBjeCA9IHggKyB3ICogMC41NDtcbiAgICBjb25zdCBjeSA9IHkgKyBoICogMC41NTtcbiAgICBpZiAoY2FyZC5pc1ByaW50ZWRKb2tlcikge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2M4OGMxYSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHggKyB3ICogMC41LCBjeSwgdyAqIDAuMjMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y2ZDg3ZCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZTYnO1xuICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5yb3VuZCh3ICogMC4yOCl9cHggR2VvcmdpYSwgc2VyaWZgO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdcdTI2MDUnLCB4ICsgdyAqIDAuNSwgY3kgKyAxKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIGlmIChjYXJkLnN1aXQgPT09ICdDJykge1xuICAgICAgY29uc3QgY2VudGVyRnMgPSBNYXRoLnJvdW5kKHcgKiAwLjQ4KTtcbiAgICAgIHRoaXMuZHJhd0NsdWJPdXRsaW5lKFxuICAgICAgICBjdHgsXG4gICAgICAgIGN4LFxuICAgICAgICBjeSxcbiAgICAgICAgY2VudGVyRnMgKiAwLjM4LFxuICAgICAgICAncmdiYSgyNCwgMjksIDM4LCAwLjk0KScsXG4gICAgICAgIE1hdGgubWF4KDEuOCwgY2VudGVyRnMgKiAwLjA3MilcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaXNSZWRcbiAgICAgICAgPyAncmdiYSgyMDAsIDMwLCA0NCwgMC45MiknXG4gICAgICAgIDogJ3JnYmEoMjQsIDI5LCAzOCwgMC45MiknO1xuICAgICAgY3R4LmZvbnQgPSBgJHtNYXRoLnJvdW5kKHcgKiAwLjQ4KX1weCBHZW9yZ2lhLCBzZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQoU1VJVF9TWU1CT0xbY2FyZC5zdWl0XSwgY3gsIGN5KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGJvdHRvbS1yaWdodCBpbnZlcnRlZCBpbmRleFxuICAgIGlmICghY2FyZC5pc1ByaW50ZWRKb2tlcikge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoeCArIHcgLSBNYXRoLm1heCg0LCB3ICogMC4wOCksIHkgKyBoIC0gTWF0aC5tYXgoNCwgaCAqIDAuMDUpKTtcbiAgICAgIGN0eC5yb3RhdGUoTWF0aC5QSSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gaW5rQ29sb3I7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICd0b3AnO1xuICAgICAgY29uc3Qgc21SYW5rID0gTWF0aC5tYXgoMTAsIE1hdGgucm91bmQodyAqIDAuMTgpKTtcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke3NtUmFua31weCBcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dChyYW5rTGFiZWwoY2FyZC5yYW5rKSwgMCwgMCk7XG4gICAgICBjb25zdCBzbVN1aXQgPSBNYXRoLm1heCg5LCBNYXRoLnJvdW5kKHcgKiAwLjE2KSk7XG4gICAgICBpZiAoY2FyZC5zdWl0ID09PSAnQycpIHtcbiAgICAgICAgdGhpcy5kcmF3Q2x1Yk91dGxpbmUoXG4gICAgICAgICAgY3R4LFxuICAgICAgICAgIHNtU3VpdCAqIDAuMzQsXG4gICAgICAgICAgc21SYW5rICogMC45NSArIHNtU3VpdCAqIDAuNDIsXG4gICAgICAgICAgc21TdWl0ICogMC4zNyxcbiAgICAgICAgICBpbmtDb2xvcixcbiAgICAgICAgICBNYXRoLm1heCgxLjAsIHNtU3VpdCAqIDAuMDg1KVxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZvbnQgPSBgJHtzbVN1aXR9cHggR2VvcmdpYSwgc2VyaWZgO1xuICAgICAgICBjdHguZmlsbFRleHQoU1VJVF9TWU1CT0xbY2FyZC5zdWl0XSwgMCwgc21SYW5rICogMC45NSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDbHViT3V0bGluZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgc2NhbGU6IG51bWJlcixcbiAgICBzdHJva2VDb2xvcjogc3RyaW5nLFxuICAgIGxpbmVXaWR0aDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHIgPSAwLjM4ICogc2NhbGU7XG4gICAgY29uc3QgdG9wWSA9IC0wLjQ2ICogc2NhbGU7XG4gICAgY29uc3Qgc2lkZVggPSAwLjQyICogc2NhbGU7XG4gICAgY29uc3Qgc2lkZVkgPSAwLjEwICogc2NhbGU7XG5cbiAgICBjb25zdCBhbHBoYSA9IE1hdGguYWNvcygwLjM1IC8gMC4zOCk7XG4gICAgY29uc3QgZGlyVEwgPSBNYXRoLmF0YW4yKDAuNTYsIC0wLjQyKTtcbiAgICBjb25zdCBkaXJUUiA9IE1hdGguYXRhbjIoMC41NiwgMC40Mik7XG4gICAgY29uc3QgZGlyUlQgPSBNYXRoLmF0YW4yKC0wLjU2LCAtMC40Mik7XG4gICAgY29uc3QgZGlyTFQgPSBNYXRoLmF0YW4yKC0wLjU2LCAwLjQyKTtcbiAgICBjb25zdCBzdGVtUmlnaHRBbmdsZSA9IDIuMzg7XG4gICAgY29uc3Qgc3RlbUxlZnRBbmdsZSA9IE1hdGguUEkgLSBzdGVtUmlnaHRBbmdsZTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gJ3RyYW5zcGFyZW50JztcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LnNoYWRvd09mZnNldFggPSAwO1xuICAgIGN0eC5zaGFkb3dPZmZzZXRZID0gMDtcbiAgICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIC8vIFRvcCBsb2JlIG91dGVyIGFyYyAobGVmdCBjbGVmdCAtPiByaWdodCBjbGVmdClcbiAgICBjdHguYXJjKDAsIHRvcFksIHIsIGRpclRMICsgYWxwaGEsIGRpclRSIC0gYWxwaGEsIGZhbHNlKTtcbiAgICAvLyBSaWdodCBsb2JlIG91dGVyIGFyYyAocmlnaHQgY2xlZnQgLT4gcmlnaHQgc3RlbSBqb2luKVxuICAgIGN0eC5hcmMoc2lkZVgsIHNpZGVZLCByLCBkaXJSVCArIGFscGhhLCBzdGVtUmlnaHRBbmdsZSwgZmFsc2UpO1xuICAgIC8vIEZsYXJlZCBzdGVtIChyaWdodCBjdXJ2ZSAtPiBmbGF0IGJhc2UgLT4gbGVmdCBjdXJ2ZSlcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygwLjA4ICogc2NhbGUsIDAuNjQgKiBzY2FsZSwgMC4zNCAqIHNjYWxlLCAwLjg2ICogc2NhbGUpO1xuICAgIGN0eC5saW5lVG8oLTAuMzQgKiBzY2FsZSwgMC44NiAqIHNjYWxlKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhcbiAgICAgIC0wLjA4ICogc2NhbGUsXG4gICAgICAwLjY0ICogc2NhbGUsXG4gICAgICAtc2lkZVggKyByICogTWF0aC5jb3Moc3RlbUxlZnRBbmdsZSksXG4gICAgICBzaWRlWSArIHIgKiBNYXRoLnNpbihzdGVtTGVmdEFuZ2xlKVxuICAgICk7XG4gICAgLy8gTGVmdCBsb2JlIG91dGVyIGFyYyAobGVmdCBzdGVtIGpvaW4gLT4gbGVmdCBjbGVmdClcbiAgICBjdHguYXJjKC1zaWRlWCwgc2lkZVksIHIsIHN0ZW1MZWZ0QW5nbGUsIGRpckxUIC0gYWxwaGEsIGZhbHNlKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2VDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gbGluZVdpZHRoO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3RQYXRoKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICByOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4ICsgcmFkaXVzLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgcmFkaXVzKTtcbiAgICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHJhZGl1cyk7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByYWRpdXMpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9pbnRJblJlY3QocHg6IG51bWJlciwgcHk6IG51bWJlciwgcjogUmVjdCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiBweCA+PSByLnggJiYgcHggPD0gci54ICsgci53ICYmIHB5ID49IHIueSAmJiBweSA8PSByLnkgKyByLmg7XG4gIH1cblxuICBwcml2YXRlIGdldENhbnZhc1BvaW50KGU6IFBvaW50ZXJFdmVudCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICB5OiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoaXRUZXN0SGFuZChweDogbnVtYmVyLCBweTogbnVtYmVyKTogSGFuZENhcmRTbG90IHwgbnVsbCB7XG4gICAgLy8gUmV2ZXJzZSBkcmF3IG9yZGVyOiByb3cgMiByaWdodC10by1sZWZ0LCB0aGVuIHJvdyAxLCB0aGVuIHJvdyAwXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaGFuZFNsb3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5oYW5kU2xvdHNbaV07XG4gICAgICBpZiAocHggPj0gcy54ICYmIHB4IDw9IHMueCArIHMudyAmJiBweSA+PSBzLnkgJiYgcHkgPD0gcy55ICsgcy5oKSB7XG4gICAgICAgIHJldHVybiBzO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEhvdmVyZWRHcm91cEF0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIGV4Y2x1ZGVDYXJkSWQ6IG51bWJlciB8IG51bGwpOiBudW1iZXIge1xuICAgIC8vIDEuIERpcmVjdCBoaXQgdGVzdCBvbiBhbnkgY2FyZCBzbG90ICh3aXRoIGdlbmVyb3VzIDZweCBwYWQpIGluIHJldmVyc2UgZHJhdyBvcmRlclxuICAgIGNvbnN0IHBhZCA9IDY7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuaGFuZFNsb3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5oYW5kU2xvdHNbaV07XG4gICAgICBpZiAoZXhjbHVkZUNhcmRJZCAhPT0gbnVsbCAmJiBzLmNhcmQuaWQgPT09IGV4Y2x1ZGVDYXJkSWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKFxuICAgICAgICBweCA+PSBzLnggLSBwYWQgJiZcbiAgICAgICAgcHggPD0gcy54ICsgcy53ICsgcGFkICYmXG4gICAgICAgIHB5ID49IHMueSAtIHBhZCAmJlxuICAgICAgICBweSA8PSBzLnkgKyBzLmggKyBwYWRcbiAgICAgICkge1xuICAgICAgICByZXR1cm4gcy5ncm91cEluZGV4O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gLTE7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVEcm9wVGFyZ2V0KFxuICAgIHB4OiBudW1iZXIsXG4gICAgcHk6IG51bWJlclxuICApOiB7XG4gICAgaW5kZXg6IG51bWJlcjtcbiAgICByb3c6IC0xIHwgMCB8IDEgfCAyO1xuICAgIHZpc3VhbFBvczogbnVtYmVyO1xuICAgIHNob3dTbG90SW5kaWNhdG9yOiBib29sZWFuO1xuICAgIGluZGljYXRvclg6IG51bWJlcjtcbiAgICBpbmRpY2F0b3JZOiBudW1iZXI7XG4gICAgaW5kaWNhdG9ySDogbnVtYmVyO1xuICAgIGhvdmVyZWRHcm91cEluZGV4OiBudW1iZXI7XG4gICAgc25hcEdyb3VwSW5kZXg6IG51bWJlcjtcbiAgICBzbmFwTGFiZWw6IHN0cmluZztcbiAgICBzbmFwSXNWYWxpZE1lbGQ6IGJvb2xlYW47XG4gIH0ge1xuICAgIGlmICh0aGlzLmhhbmRTbG90cy5sZW5ndGggPT09IDApIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluZGV4OiAwLFxuICAgICAgICByb3c6IC0xLFxuICAgICAgICB2aXN1YWxQb3M6IC0xLFxuICAgICAgICBzaG93U2xvdEluZGljYXRvcjogZmFsc2UsXG4gICAgICAgIGluZGljYXRvclg6IHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIGluZGljYXRvclk6IHRoaXMuaGVpZ2h0ICogMC44LFxuICAgICAgICBpbmRpY2F0b3JIOiA5NixcbiAgICAgICAgaG92ZXJlZEdyb3VwSW5kZXg6IC0xLFxuICAgICAgICBzbmFwR3JvdXBJbmRleDogLTEsXG4gICAgICAgIHNuYXBMYWJlbDogJycsXG4gICAgICAgIHNuYXBJc1ZhbGlkTWVsZDogZmFsc2UsXG4gICAgICB9O1xuICAgIH1cblxuICAgIGNvbnN0IGRyYWdnZWRTbG90ID1cbiAgICAgIHRoaXMucHJlc3NlZENhcmRJZCAhPT0gbnVsbFxuICAgICAgICA/IHRoaXMuaGFuZFNsb3RzLmZpbmQoKHMpID0+IHMuY2FyZC5pZCA9PT0gdGhpcy5wcmVzc2VkQ2FyZElkKSA/PyBudWxsXG4gICAgICAgIDogbnVsbDtcblxuICAgIC8vIDEuIElkZW50aWZ5IHBvcHVsYXRlZCByb3dzIChpbiB2aXN1YWwgbGVmdC10by1yaWdodCBvcmRlcikgYW5kIHBpY2sgdGFyZ2V0IHJvdyBmcm9tIHBvaW50ZXIgWVxuICAgIGNvbnN0IHBvcHVsYXRlZFJvd3M6IHtcbiAgICAgIHJvd0lkeDogMCB8IDEgfCAyO1xuICAgICAgYWxsU2xvdHM6IEhhbmRDYXJkU2xvdFtdO1xuICAgICAgdmlzaWJsZVNsb3RzOiBIYW5kQ2FyZFNsb3RbXTtcbiAgICAgIGJhc2VZOiBudW1iZXI7XG4gICAgfVtdID0gW107XG4gICAgZm9yIChjb25zdCByIG9mIFswLCAxLCAyXSBhcyBjb25zdCkge1xuICAgICAgY29uc3QgYWxsU2xvdHMgPSB0aGlzLmhhbmRTbG90cy5maWx0ZXIoKHMpID0+IHMucm93ID09PSByKTtcbiAgICAgIGlmIChhbGxTbG90cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHZpc2libGVTbG90cyA9IGFsbFNsb3RzLmZpbHRlcihcbiAgICAgICAgICAocykgPT4gcy5jYXJkLmlkICE9PSB0aGlzLnByZXNzZWRDYXJkSWRcbiAgICAgICAgKTtcbiAgICAgICAgcG9wdWxhdGVkUm93cy5wdXNoKHtcbiAgICAgICAgICByb3dJZHg6IHIsXG4gICAgICAgICAgYWxsU2xvdHMsXG4gICAgICAgICAgdmlzaWJsZVNsb3RzLFxuICAgICAgICAgIGJhc2VZOiB0aGlzLmhhbmRSb3dCYXNlWXNbcl0gPz8gYWxsU2xvdHNbMF0ueSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IHRhcmdldFJvd09iaiA9IHBvcHVsYXRlZFJvd3NbMF07XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwb3B1bGF0ZWRSb3dzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAocHkgPj0gcG9wdWxhdGVkUm93c1tpXS5iYXNlWSAtIDQpIHtcbiAgICAgICAgdGFyZ2V0Um93T2JqID0gcG9wdWxhdGVkUm93c1tpXTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCB2U2xvdHMgPSB0YXJnZXRSb3dPYmoudmlzaWJsZVNsb3RzO1xuICAgIGNvbnN0IHJvd0Jhc2VZID0gdGFyZ2V0Um93T2JqLmJhc2VZO1xuICAgIGNvbnN0IGNhcmRIID0gdGFyZ2V0Um93T2JqLmFsbFNsb3RzWzBdLmg7XG5cbiAgICBsZXQgdGFyZ2V0SW5kZXggPSBkcmFnZ2VkU2xvdCA/IGRyYWdnZWRTbG90LmhhbmRJbmRleCA6IDA7XG4gICAgbGV0IHZpc3VhbFBvcyA9IDA7XG4gICAgbGV0IGluZGljYXRvclggPSBkcmFnZ2VkU2xvdFxuICAgICAgPyBkcmFnZ2VkU2xvdC54ICsgZHJhZ2dlZFNsb3QudyAqIDAuNVxuICAgICAgOiB0aGlzLndpZHRoICogMC41O1xuICAgIGxldCBzbG90R3JvdXBJbmRleCA9IGRyYWdnZWRTbG90ID8gZHJhZ2dlZFNsb3QuZ3JvdXBJbmRleCA6IC0xO1xuXG4gICAgaWYgKHZTbG90cy5sZW5ndGggPiAwKSB7XG4gICAgICBsZXQgbWF0Y2hlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2U2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgcyA9IHZTbG90c1tpXTtcbiAgICAgICAgY29uc3QgbmV4dCA9IHZTbG90c1tpICsgMV07XG4gICAgICAgIGNvbnN0IHNhbWVHcm91cEFzTmV4dCA9ICEhbmV4dCAmJiBuZXh0Lmdyb3VwSW5kZXggPT09IHMuZ3JvdXBJbmRleDtcbiAgICAgICAgY29uc3Qgc3BsaXRYID0gc2FtZUdyb3VwQXNOZXh0XG4gICAgICAgICAgPyBzLnggKyAobmV4dC54IC0gcy54KSAqIDAuNVxuICAgICAgICAgIDogcy54ICsgcy53ICogMC41O1xuXG4gICAgICAgIGlmIChweCA8IHNwbGl0WCkge1xuICAgICAgICAgIHZpc3VhbFBvcyA9IGk7XG4gICAgICAgICAgdGFyZ2V0SW5kZXggPSBzLmhhbmRJbmRleDtcbiAgICAgICAgICBzbG90R3JvdXBJbmRleCA9IHMuZ3JvdXBJbmRleDtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkge1xuICAgICAgICAgICAgaW5kaWNhdG9yWCA9IHMueCAtIDQ7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGNvbnN0IHByZXYgPSB2U2xvdHNbaSAtIDFdO1xuICAgICAgICAgICAgaWYgKHByZXYuZ3JvdXBJbmRleCA9PT0gcy5ncm91cEluZGV4KSB7XG4gICAgICAgICAgICAgIGluZGljYXRvclggPSBzLng7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBpbmRpY2F0b3JYID0gTWF0aC5tYXgocHJldi54ICsgcHJldi53ICsgNCwgcy54IC0gNSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIG1hdGNoZWQgPSB0cnVlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9IGVsc2UgaWYgKG5leHQgJiYgbmV4dC5ncm91cEluZGV4ICE9PSBzLmdyb3VwSW5kZXgpIHtcbiAgICAgICAgICAvLyBQb2ludGVyIGlzIHBhc3QgbWlkcG9pbnQgb2Ygcywgd2hpY2ggc2l0cyBhdCBhbiBpbnRlci1ncm91cCBib3VuZGFyeSAoaW5jbHVkaW5nIHJpZ2h0LWFsaWduZWQgd3JhcHBlZCByb3dzKVxuICAgICAgICAgIGNvbnN0IGdhcE1pZCA9IChzLnggKyBzLncgKyBuZXh0LngpICogMC41O1xuICAgICAgICAgIGlmIChweCA8IGdhcE1pZCkge1xuICAgICAgICAgICAgdmlzdWFsUG9zID0gaSArIDE7XG4gICAgICAgICAgICB0YXJnZXRJbmRleCA9IHMuaGFuZEluZGV4ICsgMTtcbiAgICAgICAgICAgIHNsb3RHcm91cEluZGV4ID0gcy5ncm91cEluZGV4O1xuICAgICAgICAgICAgaW5kaWNhdG9yWCA9IE1hdGgubWluKHMueCArIHMudyArIDUsIGdhcE1pZCk7XG4gICAgICAgICAgICBtYXRjaGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW1hdGNoZWQpIHtcbiAgICAgICAgY29uc3QgbGFzdCA9IHZTbG90c1t2U2xvdHMubGVuZ3RoIC0gMV07XG4gICAgICAgIHZpc3VhbFBvcyA9IHZTbG90cy5sZW5ndGg7XG4gICAgICAgIHRhcmdldEluZGV4ID0gbGFzdC5oYW5kSW5kZXggKyAxO1xuICAgICAgICBzbG90R3JvdXBJbmRleCA9IGxhc3QuZ3JvdXBJbmRleDtcbiAgICAgICAgaW5kaWNhdG9yWCA9IGxhc3QueCArIGxhc3QudyArIDQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gRGV0ZXJtaW5lIGhvdmVyZWQgZ3JvdXAgKGRpcmVjdCBjYXJkIGhpdCwgb3IgZmFsbCBiYWNrIHRvIG5lYXJlc3Qgc2xvdCdzIGdyb3VwIHdoZW4gbmVhciB0aGUgaGFuZClcbiAgICBjb25zdCBkaXJlY3RIb3ZlcmVkR3JvdXAgPSB0aGlzLmZpbmRIb3ZlcmVkR3JvdXBBdChweCwgcHksIHRoaXMucHJlc3NlZENhcmRJZCk7XG4gICAgY29uc3QgbmVhckhhbmQgPSBweSA+PSBwb3B1bGF0ZWRSb3dzWzBdLmJhc2VZIC0gY2FyZEggKiAwLjc7XG4gICAgY29uc3QgaG92ZXJlZEdyb3VwSW5kZXggPVxuICAgICAgZGlyZWN0SG92ZXJlZEdyb3VwID49IDBcbiAgICAgICAgPyBkaXJlY3RIb3ZlcmVkR3JvdXBcbiAgICAgICAgOiBuZWFySGFuZFxuICAgICAgICAgID8gc2xvdEdyb3VwSW5kZXhcbiAgICAgICAgICA6IC0xO1xuXG4gICAgLy8gMy4gUHJlc2VydmUgZXhpc3Rpbmcgc25hcC10by1tYXRjaGluZy1zZXQgZGV0ZWN0aW9uXG4gICAgbGV0IHNuYXBHcm91cEluZGV4ID0gLTE7XG4gICAgbGV0IHNuYXBMYWJlbCA9ICcnO1xuICAgIGxldCBzbmFwSXNWYWxpZE1lbGQgPSBmYWxzZTtcblxuICAgIGlmICh0aGlzLmxhc3RTdGF0ZSAmJiBkcmFnZ2VkU2xvdCkge1xuICAgICAgY29uc3Qgdmlld2VyID0gdGhpcy5sYXN0U3RhdGUucGxheWVyc1t0aGlzLmxhc3RTdGF0ZS52aWV3aW5nUGxheWVySW5kZXhdO1xuICAgICAgaWYgKHZpZXdlcikge1xuICAgICAgICBjb25zdCBncm91cHMgPSBzcGxpdEdyb3Vwc0Zvck1hdGNoaW5nKFxuICAgICAgICAgIHZpZXdlci5oYW5kLFxuICAgICAgICAgIHZpZXdlci5ncm91cFNpemVzLFxuICAgICAgICAgIHRoaXMubGFzdFN0YXRlLndpbGRSYW5rXG4gICAgICAgICk7XG4gICAgICAgIGNvbnN0IG1hdGNoID0gZmluZE1hdGNoaW5nR3JvdXBGb3JDYXJkKFxuICAgICAgICAgIGRyYWdnZWRTbG90LmNhcmQsXG4gICAgICAgICAgZ3JvdXBzLFxuICAgICAgICAgIGRyYWdnZWRTbG90Lmdyb3VwSW5kZXgsXG4gICAgICAgICAgdGhpcy5sYXN0U3RhdGUud2lsZFJhbmssXG4gICAgICAgICAgaG92ZXJlZEdyb3VwSW5kZXhcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKG1hdGNoKSB7XG4gICAgICAgICAgc25hcEdyb3VwSW5kZXggPSBtYXRjaC5ncm91cEluZGV4O1xuICAgICAgICAgIHNuYXBMYWJlbCA9XG4gICAgICAgICAgICBtYXRjaC5tZWxkVHlwZSA9PT0gJ3B1cmVfc2VxJ1xuICAgICAgICAgICAgICA/ICdQdXJlIFNlcXVlbmNlJ1xuICAgICAgICAgICAgICA6IG1hdGNoLm1lbGRUeXBlID09PSAnaW1wdXJlX3NlcSdcbiAgICAgICAgICAgICAgICA/ICdTZXF1ZW5jZSdcbiAgICAgICAgICAgICAgICA6ICdTZXQnO1xuICAgICAgICAgIHNuYXBJc1ZhbGlkTWVsZCA9IHRydWU7XG4gICAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgICAgaG92ZXJlZEdyb3VwSW5kZXggPj0gMCAmJlxuICAgICAgICAgIGhvdmVyZWRHcm91cEluZGV4ICE9PSBkcmFnZ2VkU2xvdC5ncm91cEluZGV4ICYmXG4gICAgICAgICAgaG92ZXJlZEdyb3VwSW5kZXggPCBncm91cHMubGVuZ3RoXG4gICAgICAgICkge1xuICAgICAgICAgIGNvbnN0IGRlc3RHcnAgPSBncm91cHNbaG92ZXJlZEdyb3VwSW5kZXhdO1xuICAgICAgICAgIGNvbnN0IGlzVHJhaWxpbmdVbmdyb3VwZWQgPVxuICAgICAgICAgICAgaG92ZXJlZEdyb3VwSW5kZXggPT09IGdyb3Vwcy5sZW5ndGggLSAxICYmXG4gICAgICAgICAgICBkZXN0R3JwLmxlbmd0aCA+IDUgJiZcbiAgICAgICAgICAgIGNsYXNzaWZ5R3JvdXAoZGVzdEdycCwgdGhpcy5sYXN0U3RhdGUud2lsZFJhbmspLnR5cGUgPT09ICdpbnZhbGlkJztcbiAgICAgICAgICBpZiAoIWlzVHJhaWxpbmdVbmdyb3VwZWQpIHtcbiAgICAgICAgICAgIHNuYXBHcm91cEluZGV4ID0gaG92ZXJlZEdyb3VwSW5kZXg7XG4gICAgICAgICAgICBzbmFwTGFiZWwgPSAnTW92ZSB0byBHcm91cCc7XG4gICAgICAgICAgICBzbmFwSXNWYWxpZE1lbGQgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTaG93IHRoZSBnbG93aW5nIGluc2VydGlvbiBzbG90ICsgY2FyZCBwYXJ0aW5nIHdoZW5ldmVyIGRyYWdnaW5nIG5lYXIgY2FyZHMsXG4gICAgLy8gZXhjZXB0IHdoZW4gYXV0by1zbmFwcGluZyB0byBhIG1hdGNoaW5nIG1lbGQgaW4gYSBkaWZmZXJlbnQgZ3JvdXAgdGhhbiB0aGUgY3Vyc29yXG4gICAgY29uc3Qgc2hvd1Nsb3RJbmRpY2F0b3IgPVxuICAgICAgIXNuYXBJc1ZhbGlkTWVsZCB8fCBob3ZlcmVkR3JvdXBJbmRleCA9PT0gc25hcEdyb3VwSW5kZXg7XG5cbiAgICByZXR1cm4ge1xuICAgICAgaW5kZXg6IHRhcmdldEluZGV4LFxuICAgICAgcm93OiB0YXJnZXRSb3dPYmoucm93SWR4LFxuICAgICAgdmlzdWFsUG9zLFxuICAgICAgc2hvd1Nsb3RJbmRpY2F0b3IsXG4gICAgICBpbmRpY2F0b3JYLFxuICAgICAgaW5kaWNhdG9yWTogcm93QmFzZVksXG4gICAgICBpbmRpY2F0b3JIOiBjYXJkSCxcbiAgICAgIGhvdmVyZWRHcm91cEluZGV4LFxuICAgICAgc25hcEdyb3VwSW5kZXgsXG4gICAgICBzbmFwTGFiZWwsXG4gICAgICBzbmFwSXNWYWxpZE1lbGQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFBvaW50ZXJFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMubGFzdFN0YXRlIHx8IHRoaXMubGFzdFN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBwdCA9IHRoaXMuZ2V0Q2FudmFzUG9pbnQoZSk7XG4gICAgICB0aGlzLnBvaW50ZXJTdGFydFggPSBwdC54O1xuICAgICAgdGhpcy5wb2ludGVyU3RhcnRZID0gcHQueTtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwdC54O1xuICAgICAgdGhpcy5wb2ludGVyWSA9IHB0Lnk7XG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuaGFzRHJhZ2dlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5wcmVzc2VkQ2FyZElkID0gbnVsbDtcbiAgICAgIHRoaXMucHJlc3NlZFNsb3RSZWN0ID0gbnVsbDtcbiAgICAgIHRoaXMuZHJvcFRhcmdldEluZGV4ID0gLTE7XG4gICAgICB0aGlzLmRyb3BUYXJnZXRSb3cgPSAtMTtcbiAgICAgIHRoaXMuZHJvcFZpc3VhbFBvcyA9IC0xO1xuICAgICAgdGhpcy5kcm9wU2hvd1Nsb3RJbmRpY2F0b3IgPSBmYWxzZTtcbiAgICAgIHRoaXMuZHJvcEhvdmVyZWRHcm91cEluZGV4ID0gLTE7XG4gICAgICB0aGlzLmRyb3BTbmFwR3JvdXBJbmRleCA9IC0xO1xuICAgICAgdGhpcy5kcm9wU25hcExhYmVsID0gJyc7XG4gICAgICB0aGlzLmRyb3BTbmFwSXNWYWxpZE1lbGQgPSBmYWxzZTtcblxuICAgICAgLy8gMS4gUHJlc3NpbmcgYSBjYXJkIGluIHRoZSBwbGF5ZXIncyAzLXJvdyBoYW5kIC0+IGRlZmVyIGFjdGlvbiB0byBwb2ludGVydXAgKGRyYWcgdnMgdGFwLXRvLXNlbGVjdClcbiAgICAgIGNvbnN0IGhpdFNsb3QgPSB0aGlzLmhpdFRlc3RIYW5kKHB0LngsIHB0LnkpO1xuICAgICAgaWYgKGhpdFNsb3QpIHtcbiAgICAgICAgdGhpcy5wb2ludGVyRG93biA9IHRydWU7XG4gICAgICAgIHRoaXMucHJlc3NlZENhcmRJZCA9IGhpdFNsb3QuY2FyZC5pZDtcbiAgICAgICAgdGhpcy5wcmVzc2VkU2xvdFJlY3QgPSB7XG4gICAgICAgICAgeDogaGl0U2xvdC54LFxuICAgICAgICAgIHk6IGhpdFNsb3QueSxcbiAgICAgICAgICB3OiBoaXRTbG90LncsXG4gICAgICAgICAgaDogaGl0U2xvdC5oLFxuICAgICAgICB9O1xuICAgICAgICB0aGlzLmNhbnZhcy5zZXRQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyAyLiBDbGljayBTdG9jayBwaWxlIChvciB0dWNrZWQgQ3V0IEpva2VyIGFyZWEpIC0+IGRyYXcgZnJvbSBTdG9ja1xuICAgICAgY29uc3Qgc3RvY2tIaXRSZWN0OiBSZWN0ID0ge1xuICAgICAgICB4OiB0aGlzLnN0b2NrUmVjdC54IC0gdGhpcy5zdG9ja1JlY3QudyAqIDAuNTUsXG4gICAgICAgIHk6IHRoaXMuc3RvY2tSZWN0LnkgLSA0LFxuICAgICAgICB3OiB0aGlzLnN0b2NrUmVjdC53ICogMS41NSArIDQsXG4gICAgICAgIGg6IHRoaXMuc3RvY2tSZWN0LmggKyA4LFxuICAgICAgfTtcbiAgICAgIGlmICh0aGlzLnBvaW50SW5SZWN0KHB0LngsIHB0LnksIHN0b2NrSGl0UmVjdCkpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGlja1N0b2NrKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gMy4gQ2xpY2sgRGlzY2FyZCBwaWxlIC0+IGRyYXcgZnJvbSBEaXNjYXJkIE9SIGRpc2NhcmQgMSBzZWxlY3RlZCBjYXJkXG4gICAgICBpZiAodGhpcy5wb2ludEluUmVjdChwdC54LCBwdC55LCB0aGlzLmRpc2NhcmRSZWN0KSkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrRGlzY2FyZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIDQuIENsaWNrIGVtcHR5IGZlbHQgLT4gY2xlYXIgY2FyZCBzZWxlY3Rpb25cbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tUYWJsZUVtcHR5Py4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmxhc3RTdGF0ZSB8fCB0aGlzLmxhc3RTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5nZXRDYW52YXNQb2ludChlKTtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwdC54O1xuICAgICAgdGhpcy5wb2ludGVyWSA9IHB0Lnk7XG5cbiAgICAgIC8vIEFjdGl2ZSBkcmFnIGhhbmRsaW5nIGZvciBzbmFwcGluZy9ncm91cGluZy9yZW9yZGVyaW5nIGNhcmRzIGluIGhhbmRcbiAgICAgIGlmICh0aGlzLnBvaW50ZXJEb3duICYmIHRoaXMucHJlc3NlZENhcmRJZCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChcbiAgICAgICAgICBwdC54IC0gdGhpcy5wb2ludGVyU3RhcnRYLFxuICAgICAgICAgIHB0LnkgLSB0aGlzLnBvaW50ZXJTdGFydFlcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgJiYgZGlzdCA+IDEyKSB7XG4gICAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmhhc0RyYWdnZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWJiaW5nJztcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5pc0RyYWdnaW5nKSB7XG4gICAgICAgICAgY29uc3QgZHJvcCA9IHRoaXMuY29tcHV0ZURyb3BUYXJnZXQocHQueCwgcHQueSk7XG4gICAgICAgICAgdGhpcy5kcm9wVGFyZ2V0SW5kZXggPSBkcm9wLmluZGV4O1xuICAgICAgICAgIHRoaXMuZHJvcFRhcmdldFJvdyA9IGRyb3Aucm93O1xuICAgICAgICAgIHRoaXMuZHJvcFZpc3VhbFBvcyA9IGRyb3AudmlzdWFsUG9zO1xuICAgICAgICAgIHRoaXMuZHJvcFNob3dTbG90SW5kaWNhdG9yID0gZHJvcC5zaG93U2xvdEluZGljYXRvcjtcbiAgICAgICAgICB0aGlzLmRyb3BJbmRpY2F0b3JYID0gZHJvcC5pbmRpY2F0b3JYO1xuICAgICAgICAgIHRoaXMuZHJvcEluZGljYXRvclkgPSBkcm9wLmluZGljYXRvclk7XG4gICAgICAgICAgdGhpcy5kcm9wSW5kaWNhdG9ySCA9IGRyb3AuaW5kaWNhdG9ySDtcbiAgICAgICAgICB0aGlzLmRyb3BIb3ZlcmVkR3JvdXBJbmRleCA9IGRyb3AuaG92ZXJlZEdyb3VwSW5kZXg7XG4gICAgICAgICAgdGhpcy5kcm9wU25hcEdyb3VwSW5kZXggPSBkcm9wLnNuYXBHcm91cEluZGV4O1xuICAgICAgICAgIHRoaXMuZHJvcFNuYXBMYWJlbCA9IGRyb3Auc25hcExhYmVsO1xuICAgICAgICAgIHRoaXMuZHJvcFNuYXBJc1ZhbGlkTWVsZCA9IGRyb3Auc25hcElzVmFsaWRNZWxkO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gSG92ZXIgZmVlZGJhY2sgd2hlbiBub3QgZHJhZ2dpbmdcbiAgICAgIGNvbnN0IGlzSHVtYW5UdXJuID1cbiAgICAgICAgdGhpcy5sYXN0U3RhdGUuY3VycmVudFBsYXllckluZGV4ID09PSB0aGlzLmxhc3RTdGF0ZS52aWV3aW5nUGxheWVySW5kZXg7XG4gICAgICBjb25zdCBoaXRIYW5kID0gdGhpcy5oaXRUZXN0SGFuZChwdC54LCBwdC55KTtcblxuICAgICAgaWYgKGhpdEhhbmQpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkQ2FyZElkID0gaGl0SGFuZC5jYXJkLmlkO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgICB9IGVsc2UgaWYgKGlzSHVtYW5UdXJuICYmIHRoaXMubGFzdFN0YXRlLnR1cm5QaGFzZSA9PT0gJ2RyYXcnKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICAgIGNvbnN0IHN0b2NrSGl0UmVjdDogUmVjdCA9IHtcbiAgICAgICAgICB4OiB0aGlzLnN0b2NrUmVjdC54IC0gdGhpcy5zdG9ja1JlY3QudyAqIDAuNTUsXG4gICAgICAgICAgeTogdGhpcy5zdG9ja1JlY3QueSAtIDQsXG4gICAgICAgICAgdzogdGhpcy5zdG9ja1JlY3QudyAqIDEuNTUgKyA0LFxuICAgICAgICAgIGg6IHRoaXMuc3RvY2tSZWN0LmggKyA4LFxuICAgICAgICB9O1xuICAgICAgICBjb25zdCBvdmVyUGlsZSA9XG4gICAgICAgICAgdGhpcy5wb2ludEluUmVjdChwdC54LCBwdC55LCBzdG9ja0hpdFJlY3QpIHx8XG4gICAgICAgICAgKHRoaXMubGFzdFN0YXRlLmRpc2NhcmRQaWxlLmxlbmd0aCA+IDAgJiZcbiAgICAgICAgICAgIHRoaXMucG9pbnRJblJlY3QocHQueCwgcHQueSwgdGhpcy5kaXNjYXJkUmVjdCkpO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSBvdmVyUGlsZSA/ICdwb2ludGVyJyA6ICdkZWZhdWx0JztcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIGlzSHVtYW5UdXJuICYmXG4gICAgICAgIHRoaXMubGFzdFN0YXRlLnR1cm5QaGFzZSA9PT0gJ21lbGRfZGlzY2FyZCcgJiZcbiAgICAgICAgdGhpcy5sYXN0U3RhdGUuc2VsZWN0ZWRDYXJkSWRzLnNpemUgPT09IDEgJiZcbiAgICAgICAgdGhpcy5wb2ludEluUmVjdChwdC54LCBwdC55LCB0aGlzLmRpc2NhcmRSZWN0KVxuICAgICAgKSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdwb2ludGVyJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaG92ZXJlZENhcmRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdkZWZhdWx0JztcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IHJlc2V0RHJhZ1N0YXRlID0gKCkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgdGhpcy5wcmVzc2VkQ2FyZElkID0gbnVsbDtcbiAgICAgIHRoaXMucHJlc3NlZFNsb3RSZWN0ID0gbnVsbDtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5oYXNEcmFnZ2VkID0gZmFsc2U7XG4gICAgICB0aGlzLmRyb3BUYXJnZXRJbmRleCA9IC0xO1xuICAgICAgdGhpcy5kcm9wVGFyZ2V0Um93ID0gLTE7XG4gICAgICB0aGlzLmRyb3BWaXN1YWxQb3MgPSAtMTtcbiAgICAgIHRoaXMuZHJvcFNob3dTbG90SW5kaWNhdG9yID0gZmFsc2U7XG4gICAgICB0aGlzLmRyb3BIb3ZlcmVkR3JvdXBJbmRleCA9IC0xO1xuICAgICAgdGhpcy5kcm9wU25hcEdyb3VwSW5kZXggPSAtMTtcbiAgICAgIHRoaXMuZHJvcFNuYXBMYWJlbCA9ICcnO1xuICAgICAgdGhpcy5kcm9wU25hcElzVmFsaWRNZWxkID0gZmFsc2U7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgfTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5wb2ludGVyRG93bikgcmV0dXJuO1xuXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZyAmJlxuICAgICAgICB0aGlzLnByZXNzZWRDYXJkSWQgIT09IG51bGwgJiZcbiAgICAgICAgdGhpcy5kcm9wVGFyZ2V0SW5kZXggPj0gMFxuICAgICAgKSB7XG4gICAgICAgIC8vIFNlZWQgY2FyZCB2aXN1YWwgYXQgcmVsZWFzZSBwb2ludCBzbyBpdCBnbGlkZXMgc21vb3RobHkgaW50byBpdHMgbWF0Y2hpbmcgc2V0XG4gICAgICAgIGNvbnN0IHZpcyA9IHRoaXMuY2FyZFZpc3VhbHMuZ2V0KHRoaXMucHJlc3NlZENhcmRJZCk7XG4gICAgICAgIGNvbnN0IGRyYWdnZWRTbG90ID0gdGhpcy5oYW5kU2xvdHMuZmluZChcbiAgICAgICAgICAocykgPT4gcy5jYXJkLmlkID09PSB0aGlzLnByZXNzZWRDYXJkSWRcbiAgICAgICAgKTtcbiAgICAgICAgaWYgKHZpcyAmJiBkcmFnZ2VkU2xvdCkge1xuICAgICAgICAgIHZpcy54ID0gdGhpcy5wb2ludGVyWCAtIGRyYWdnZWRTbG90LncgKiAwLjU7XG4gICAgICAgICAgdmlzLnkgPSB0aGlzLnBvaW50ZXJZIC0gMTIgLSBkcmFnZ2VkU2xvdC5oICogMC41O1xuICAgICAgICAgIHZpcy5zY2FsZSA9IDEuMDc7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25SZW9yZGVyQ2FyZChcbiAgICAgICAgICB0aGlzLnByZXNzZWRDYXJkSWQsXG4gICAgICAgICAgdGhpcy5kcm9wVGFyZ2V0SW5kZXgsXG4gICAgICAgICAgdGhpcy5kcm9wSG92ZXJlZEdyb3VwSW5kZXhcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgICF0aGlzLmhhc0RyYWdnZWQgJiZcbiAgICAgICAgdGhpcy5wcmVzc2VkQ2FyZElkICE9PSBudWxsICYmXG4gICAgICAgIHRoaXMucHJlc3NlZFNsb3RSZWN0ICE9PSBudWxsXG4gICAgICApIHtcbiAgICAgICAgLy8gQ3Jpc3AgY2xpY2svdGFwIC0+IHRvZ2dsZSBjYXJkIHNlbGVjdGlvbiAocG9wLXVwKVxuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrSGFuZENhcmQodGhpcy5wcmVzc2VkQ2FyZElkLCB0aGlzLnByZXNzZWRTbG90UmVjdCk7XG4gICAgICB9XG5cbiAgICAgIHJlc2V0RHJhZ1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKCkgPT4ge1xuICAgICAgcmVzZXREcmFnU3RhdGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5wb2ludGVyRG93bikge1xuICAgICAgICB0aGlzLmhvdmVyZWRDYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBDYXJkLCBSYW5rIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgYXV0b0dyb3VwSGFuZCxcbiAgY2FyZFBvaW50VmFsdWUsXG4gIGZpbmRCZXN0RGVjbGFyYXRpb25EaXNjYXJkLFxuICBpc1dpbGRDYXJkLFxufSBmcm9tICcuL3J1bGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBBaURyYXdEZWNpc2lvbiB7XG4gIHNvdXJjZTogJ3N0b2NrJyB8ICdkaXNjYXJkJztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBaURpc2NhcmREZWNpc2lvbiB7XG4gIGRlY2xhcmU6IGJvb2xlYW47XG4gIGRpc2NhcmRDYXJkOiBDYXJkO1xuICBuZXdIYW5kOiBDYXJkW107XG4gIG5ld0dyb3VwU2l6ZXM6IG51bWJlcltdO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyB3aGV0aGVyIHRoZSBBSSBzaG91bGQgcGljayB0aGUgdG9wIGNhcmQgb2YgdGhlIERpc2NhcmQgcGlsZSBvciBkcmF3IGZyb20gU3RvY2suXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZWNpZGVBaURyYXcoXG4gIGhhbmQyMTogQ2FyZFtdLFxuICB0b3BEaXNjYXJkOiBDYXJkIHwgbnVsbCxcbiAgd2lsZFJhbms6IFJhbmtcbik6IEFpRHJhd0RlY2lzaW9uIHtcbiAgaWYgKCF0b3BEaXNjYXJkKSByZXR1cm4geyBzb3VyY2U6ICdzdG9jaycgfTtcblxuICAvLyBBbHdheXMgdGFrZSBhIHdpbGQvam9rZXIgaWYgc29tZW9uZSBkaXNjYXJkZWQgb25lIChyYXJlIGJ1dCBodWdlIHZhbHVlKVxuICBpZiAoaXNXaWxkQ2FyZCh0b3BEaXNjYXJkLCB3aWxkUmFuaykpIHtcbiAgICByZXR1cm4geyBzb3VyY2U6ICdkaXNjYXJkJyB9O1xuICB9XG5cbiAgY29uc3QgYmVmb3JlID0gYXV0b0dyb3VwSGFuZChoYW5kMjEsIHdpbGRSYW5rKS5ldmFsdWF0aW9uO1xuICBjb25zdCBoYW5kMjIgPSBbLi4uaGFuZDIxLCB0b3BEaXNjYXJkXTtcblxuICAvLyBJZiB0YWtpbmcgdGhpcyBjYXJkIGxldHMgdXMgZGVjbGFyZSBpbW1lZGlhdGVseSwgdGFrZSBpdCFcbiAgaWYgKGZpbmRCZXN0RGVjbGFyYXRpb25EaXNjYXJkKGhhbmQyMiwgd2lsZFJhbmspKSB7XG4gICAgcmV0dXJuIHsgc291cmNlOiAnZGlzY2FyZCcgfTtcbiAgfVxuXG4gIC8vIENoZWNrIGJlc3QgMjEtY2FyZCBoYW5kIGFmdGVyIHRha2luZyB0b3BEaXNjYXJkIGFuZCBkaXNjYXJkaW5nIG91ciB3b3JzdCBjYXJkXG4gIGNvbnN0IGFmdGVyRGVjaXNpb24gPSBkZWNpZGVBaURpc2NhcmQoaGFuZDIyLCB3aWxkUmFuaywgdG9wRGlzY2FyZC5pZCk7XG4gIGNvbnN0IGFmdGVyRXZhbCA9IGF1dG9Hcm91cEhhbmQoYWZ0ZXJEZWNpc2lvbi5uZXdIYW5kLCB3aWxkUmFuaykuZXZhbHVhdGlvbjtcblxuICAvLyBQcmVmZXIgdGFraW5nIGRpc2NhcmQgaWYgaXQgY3JlYXRlcyBhIG5ldyBQdXJlIFNlcXVlbmNlLCBuZXcgU2VxdWVuY2UsIG9yIHJlZHVjZXMgZGVhZHdvb2QgPj0gNiBwdHNcbiAgaWYgKGFmdGVyRXZhbC5wdXJlU2VxQ291bnQgPiBiZWZvcmUucHVyZVNlcUNvdW50KSB7XG4gICAgcmV0dXJuIHsgc291cmNlOiAnZGlzY2FyZCcgfTtcbiAgfVxuICBpZiAoXG4gICAgYmVmb3JlLnB1cmVTZXFDb3VudCArIGJlZm9yZS5pbXB1cmVTZXFDb3VudCA8IDIgJiZcbiAgICBhZnRlckV2YWwucHVyZVNlcUNvdW50ICsgYWZ0ZXJFdmFsLmltcHVyZVNlcUNvdW50ID5cbiAgICAgIGJlZm9yZS5wdXJlU2VxQ291bnQgKyBiZWZvcmUuaW1wdXJlU2VxQ291bnRcbiAgKSB7XG4gICAgcmV0dXJuIHsgc291cmNlOiAnZGlzY2FyZCcgfTtcbiAgfVxuICBpZiAoYmVmb3JlLmRlYWR3b29kUG9pbnRzIC0gYWZ0ZXJFdmFsLmRlYWR3b29kUG9pbnRzID49IDYpIHtcbiAgICByZXR1cm4geyBzb3VyY2U6ICdkaXNjYXJkJyB9O1xuICB9XG5cbiAgcmV0dXJuIHsgc291cmNlOiAnc3RvY2snIH07XG59XG5cbi8qKlxuICogR2l2ZW4gYSAyMi1jYXJkIGhhbmQgYWZ0ZXIgZHJhd2luZywgZGVjaWRlcyB3aGV0aGVyIHRvIERlY2xhcmUgb3Igd2hpY2ggc2luZ2xlIGNhcmQgdG8gRGlzY2FyZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRlY2lkZUFpRGlzY2FyZChcbiAgaGFuZDIyOiBDYXJkW10sXG4gIHdpbGRSYW5rOiBSYW5rLFxuICBqdXN0UGlja2VkQ2FyZElkPzogbnVtYmVyXG4pOiBBaURpc2NhcmREZWNpc2lvbiB7XG4gIC8vIDEuIENoZWNrIGZvciBpbW1lZGlhdGUgdmFsaWQgMjEtY2FyZCBkZWNsYXJhdGlvbiFcbiAgY29uc3Qgd2lubmluZyA9IGZpbmRCZXN0RGVjbGFyYXRpb25EaXNjYXJkKGhhbmQyMiwgd2lsZFJhbmspO1xuICBpZiAod2lubmluZykge1xuICAgIHJldHVybiB7XG4gICAgICBkZWNsYXJlOiB0cnVlLFxuICAgICAgZGlzY2FyZENhcmQ6IHdpbm5pbmcuZGlzY2FyZENhcmQsXG4gICAgICBuZXdIYW5kOiB3aW5uaW5nLmhhbmQsXG4gICAgICBuZXdHcm91cFNpemVzOiB3aW5uaW5nLmdyb3VwU2l6ZXMsXG4gICAgfTtcbiAgfVxuXG4gIC8vIDIuIEF1dG8tZ3JvdXAgdGhlIDIyIGNhcmRzIHRvIGlkZW50aWZ5IGRlYWR3b29kIHZzIG1lbGRlZCBjYXJkc1xuICBjb25zdCBncm91cGVkMjIgPSBhdXRvR3JvdXBIYW5kKGhhbmQyMiwgd2lsZFJhbmspO1xuICBjb25zdCBkZWFkd29vZENhcmRzOiBDYXJkW10gPSBbXTtcbiAgZm9yIChjb25zdCBnIG9mIGdyb3VwZWQyMi5ldmFsdWF0aW9uLmdyb3Vwcykge1xuICAgIGlmIChnLnR5cGUgPT09ICdpbnZhbGlkJykge1xuICAgICAgZGVhZHdvb2RDYXJkcy5wdXNoKC4uLmcuY2FyZHMpO1xuICAgIH1cbiAgfVxuXG4gIC8vIENhbmRpZGF0ZXMgdG8gZGlzY2FyZDogcHJlZmVyIG5vbi13aWxkIGRlYWR3b29kIGNhcmRzOyBhdm9pZCBkaXNjYXJkaW5nIHRoZSBjYXJkIHdlIGp1c3QgcGlja2VkIGZyb20gZGlzY2FyZFxuICBsZXQgY2FuZGlkYXRlcyA9IGRlYWR3b29kQ2FyZHMuZmlsdGVyKFxuICAgIChjKSA9PiAhaXNXaWxkQ2FyZChjLCB3aWxkUmFuaykgJiYgYy5pZCAhPT0ganVzdFBpY2tlZENhcmRJZFxuICApO1xuICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPT09IDApIHtcbiAgICBjYW5kaWRhdGVzID0gaGFuZDIyLmZpbHRlcihcbiAgICAgIChjKSA9PiAhaXNXaWxkQ2FyZChjLCB3aWxkUmFuaykgJiYgYy5pZCAhPT0ganVzdFBpY2tlZENhcmRJZFxuICAgICk7XG4gIH1cbiAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgY2FuZGlkYXRlcyA9IGhhbmQyMi5maWx0ZXIoKGMpID0+IGMuaWQgIT09IGp1c3RQaWNrZWRDYXJkSWQpO1xuICB9XG4gIGlmIChjYW5kaWRhdGVzLmxlbmd0aCA9PT0gMCkge1xuICAgIGNhbmRpZGF0ZXMgPSBbLi4uaGFuZDIyXTtcbiAgfVxuXG4gIC8vIFNjb3JlIGVhY2ggY2FuZGlkYXRlIGRpc2NhcmQ6IGhpZ2hlciBzY29yZSA9IGJldHRlciB0byBkaXNjYXJkXG4gIC8vIFByZWZlciBzaGVkZGluZyBoaWdoIHBvaW50IHZhbHVlLCBpc29sYXRlZCBjYXJkcyAobm8gc2FtZS1zdWl0IG5laWdoYm9ycyBvciBzYW1lLXJhbmsgcGVlcnMgaW4gZGVhZHdvb2QpXG4gIGxldCBiZXN0RGlzY2FyZCA9IGNhbmRpZGF0ZXNbMF07XG4gIGxldCBiZXN0U2NvcmUgPSAtSW5maW5pdHk7XG5cbiAgZm9yIChjb25zdCBjYXJkIG9mIGNhbmRpZGF0ZXMpIHtcbiAgICBsZXQgc2NvcmUgPSBjYXJkUG9pbnRWYWx1ZShjYXJkLCB3aWxkUmFuaykgKiAyLjI7XG5cbiAgICAvLyBQZW5hbGl6ZSBkaXNjYXJkaW5nIGNhcmRzIHRoYXQgY29ubmVjdCB3aXRoIG90aGVyIGRlYWR3b29kIGNhcmRzXG4gICAgZm9yIChjb25zdCBvdGhlciBvZiBkZWFkd29vZENhcmRzKSB7XG4gICAgICBpZiAob3RoZXIuaWQgPT09IGNhcmQuaWQgfHwgaXNXaWxkQ2FyZChvdGhlciwgd2lsZFJhbmspKSBjb250aW51ZTtcbiAgICAgIGlmIChvdGhlci5zdWl0ID09PSBjYXJkLnN1aXQpIHtcbiAgICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKG90aGVyLnJhbmsgLSBjYXJkLnJhbmspO1xuICAgICAgICBpZiAoZGlmZiA9PT0gMSkgc2NvcmUgLT0gMTE7XG4gICAgICAgIGVsc2UgaWYgKGRpZmYgPT09IDIpIHNjb3JlIC09IDY7XG4gICAgICAgIGVsc2UgaWYgKGRpZmYgPT09IDApIHNjb3JlICs9IDU7IC8vIGR1cGxpY2F0ZSBjYXJkIGluIHNhbWUgc3VpdCBpcyByZWR1bmRhbnRcbiAgICAgICAgLy8gQWNlLWhpZ2ggY29ubmVjdGl2aXR5XG4gICAgICAgIGlmIChcbiAgICAgICAgICAoY2FyZC5yYW5rID09PSAxICYmIChvdGhlci5yYW5rID09PSAxMyB8fCBvdGhlci5yYW5rID09PSAxMikpIHx8XG4gICAgICAgICAgKG90aGVyLnJhbmsgPT09IDEgJiYgKGNhcmQucmFuayA9PT0gMTMgfHwgY2FyZC5yYW5rID09PSAxMikpXG4gICAgICAgICkge1xuICAgICAgICAgIHNjb3JlIC09IDk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAob3RoZXIucmFuayA9PT0gY2FyZC5yYW5rKSB7XG4gICAgICAgIHNjb3JlIC09IDc7IC8vIHBvdGVudGlhbCBzZXQgcGFpclxuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzY29yZSA+IGJlc3RTY29yZSkge1xuICAgICAgYmVzdFNjb3JlID0gc2NvcmU7XG4gICAgICBiZXN0RGlzY2FyZCA9IGNhcmQ7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcmVtYWluaW5nMjEgPSBoYW5kMjIuZmlsdGVyKChjKSA9PiBjLmlkICE9PSBiZXN0RGlzY2FyZC5pZCk7XG4gIGNvbnN0IGZpbmFsR3JvdXBlZCA9IGF1dG9Hcm91cEhhbmQocmVtYWluaW5nMjEsIHdpbGRSYW5rKTtcblxuICByZXR1cm4ge1xuICAgIGRlY2xhcmU6IGZhbHNlLFxuICAgIGRpc2NhcmRDYXJkOiBiZXN0RGlzY2FyZCxcbiAgICBuZXdIYW5kOiBmaW5hbEdyb3VwZWQuaGFuZCxcbiAgICBuZXdHcm91cFNpemVzOiBmaW5hbEdyb3VwZWQuZ3JvdXBTaXplcyxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBzb3VuZCB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBsb2FkU2F2ZURhdGEsXG4gIHJlZ2lzdGVyQXV0b1NhdmUsXG4gIHNhdmVTYXZlRGF0YSxcbn0gZnJvbSAnLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBUYWJsZUNhbnZhcyB9IGZyb20gJy4vcmVuZGVyZXIvdGFibGVDYW52YXMnO1xuaW1wb3J0IHsgZGVjaWRlQWlEaXNjYXJkLCBkZWNpZGVBaURyYXcgfSBmcm9tICcuL3J1bW15L2FpJztcbmltcG9ydCB7XG4gIGF1dG9Hcm91cEhhbmQsXG4gIGNhcmRQb2ludFZhbHVlLFxuICBjbGFzc2lmeUdyb3VwLFxuICBjcmVhdGVEZWNrLFxuICBmaW5kQ29udGlndW91c01lbGRzLFxuICBmaW5kTWF0Y2hpbmdHcm91cEZvckNhcmQsXG4gIGdyb3VwSW5pdGlhbFNlcXVlbmNlc0FuZEpva2VycyxcbiAgaW5zZXJ0RHJhd25DYXJkSW50b0hhbmQsXG4gIGlzV2lsZENhcmQsXG4gIG5vcm1hbGl6ZUdyb3VwU2l6ZXMsXG4gIHJhbmtMYWJlbCxcbiAgc2h1ZmZsZUNhcmRzLFxuICBzbGljZUhhbmRCeUdyb3VwcyxcbiAgc29ydENhcmRzQnlTdWl0LFxuICBzb3J0Q2FyZHNGb3JNZWxkLFxuICBzcGxpdEdyb3Vwc0Zvck1hdGNoaW5nLFxuICBTVUlUX1NZTUJPTCxcbn0gZnJvbSAnLi9ydW1teS9ydWxlcyc7XG5pbXBvcnQge1xuICBDYXJkLFxuICBHYW1lTW9kZSxcbiAgSGFuZEV2YWx1YXRpb24sXG4gIFBsYXllcixcbiAgUmFuayxcbiAgUm91bmRTdW1tYXJ5RW50cnksXG4gIFNhdmVEYXRhLFxuICBTY3JlZW5TdGF0ZSxcbiAgVHVyblBoYXNlLFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgQUlfTkFNRVMgPSBbJ0V2ZWx5bicsICdBcnRodXInLCAnQ2xhcmEnXTtcbmNvbnN0IEFWQVRBUl9DT0xPUlMgPSBbJyMxZDdhNTMnLCAnIzhjMmQzYicsICcjMmI1ZDhjJywgJyM3YTRiOGMnXTtcblxuY2xhc3MgR3JhbmRNZWxkc0dhbWUge1xuICBwcml2YXRlIHRhYmxlOiBUYWJsZUNhbnZhcztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwbGF5ZXJDb3VudDogMiB8IDMgfCA0ID0gNDtcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdhaSc7XG4gIHByaXZhdGUgcm91bmQgPSAxO1xuXG4gIHByaXZhdGUgcGxheWVyczogUGxheWVyW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50UGxheWVySW5kZXggPSAwO1xuICBwcml2YXRlIHZpZXdpbmdQbGF5ZXJJbmRleCA9IDA7XG4gIHByaXZhdGUgdHVyblBoYXNlOiBUdXJuUGhhc2UgPSAnZHJhdyc7XG5cbiAgcHJpdmF0ZSBzdG9jazogQ2FyZFtdID0gW107XG4gIHByaXZhdGUgZGlzY2FyZFBpbGU6IENhcmRbXSA9IFtdO1xuICBwcml2YXRlIGN1dEpva2VyQ2FyZDogQ2FyZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbGRSYW5rOiBSYW5rID0gMTtcblxuICBwcml2YXRlIGp1c3RQaWNrZWREaXNjYXJkSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGN1c3RvbU9yZGVyZWRQbGF5ZXJzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgYWlUaW1lciA9IDA7XG4gIHByaXZhdGUgYWlTdGVwOiAnZHJhdycgfCAnZGlzY2FyZCcgPSAnZHJhdyc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJhZlRpbWUgPSAwO1xuXG4gIC8vIENhY2hlZCBldmFsdWF0aW9uLCBtZWxkZWQgY2FyZCBJRHMsIGFuZCBncm91cCBicmVhayBpbmRpY2VzIGZvciB2aWV3aW5nIHBsYXllclxuICBwcml2YXRlIGNhY2hlZEV2YWw6IEhhbmRFdmFsdWF0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FjaGVkTWVsZGVkSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgY2FjaGVkQnJlYWtBZnRlckluZGljZXMgPSBuZXcgU2V0PG51bWJlcj4oKTtcblxuICAvLyBET00gRWxlbWVudHNcbiAgcHJpdmF0ZSBodWRMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGF5ZXInKSE7XG4gIHByaXZhdGUgaGFuZEFjdGlvbkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoYW5kLWFjdGlvbi1iYXInKSE7XG4gIHByaXZhdGUgYnRuR3JvdXBDYXJkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3JvdXAtY2FyZHMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5EaXNjYXJkQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZGlzY2FyZC1jYXJkJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaGFuZEFjdGlvbkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFuZC1hY3Rpb24taGludCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBtZW51T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW51LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcnVsZXNPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3J1bGVzLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuXG4gIHByaXZhdGUgbWVudVN0YXR1cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZW51LXN0YXR1cycpITtcbiAgcHJpdmF0ZSBidG5NZW51U291bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUtc291bmQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZVN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXN0YXRzJykhO1xuICBwcml2YXRlIHN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICBwcml2YXRlIHN1bW1hcnlTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN1YnRpdGxlJykhO1xuICBwcml2YXRlIHN1bW1hcnlCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYm9keScpITtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBjb25zdCBjYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFibGUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgdGhpcy50YWJsZSA9IG5ldyBUYWJsZUNhbnZhcyhjYW52YXMsIHtcbiAgICAgIG9uQ2xpY2tTdG9jazogKCkgPT4gdGhpcy5oYW5kbGVIdW1hbkRyYXcoJ3N0b2NrJyksXG4gICAgICBvbkNsaWNrRGlzY2FyZDogKCkgPT4gdGhpcy5oYW5kbGVDbGlja0Rpc2NhcmRQaWxlKCksXG4gICAgICBvbkNsaWNrSGFuZENhcmQ6IChjYXJkSWQpID0+IHRoaXMuaGFuZGxlVG9nZ2xlU2VsZWN0Q2FyZChjYXJkSWQpLFxuICAgICAgb25SZW9yZGVyQ2FyZDogKGNhcmRJZCwgdGFyZ2V0SW5kZXgsIGhvdmVyZWRHcm91cEluZGV4KSA9PlxuICAgICAgICB0aGlzLmhhbmRsZVJlb3JkZXJDYXJkKGNhcmRJZCwgdGFyZ2V0SW5kZXgsIGhvdmVyZWRHcm91cEluZGV4KSxcbiAgICAgIG9uQ2xpY2tUYWJsZUVtcHR5OiAoKSA9PiB0aGlzLmNsZWFyU2VsZWN0aW9uKCksXG4gICAgfSk7XG5cbiAgICBzb3VuZC5pbml0KGZhbHNlKTtcbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKHQpID0+IHRoaXMubG9vcCh0KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2F2ZSA9IGF3YWl0IGxvYWRTYXZlRGF0YSgpO1xuICAgIHRoaXMucGxheWVyQ291bnQgPSB0aGlzLnNhdmUucHJlZmVycmVkUGxheWVycztcbiAgICB0aGlzLm1vZGUgPSAnYWknO1xuICAgIHRoaXMuc2F2ZS5wcmVmZXJyZWRNb2RlID0gJ2FpJztcbiAgICBzb3VuZC5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHRoaXMudXBkYXRlU291bmRCdXR0b24oKTtcbiAgICB0aGlzLnN5bmNTZXR1cEJ1dHRvbnMoKTtcbiAgICB0aGlzLnVwZGF0ZVRpdGxlU3RhdHMoKTtcbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+IHRoaXMuc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRVSSgpOiB2b2lkIHtcbiAgICBjb25zdCB1bmxvY2tBdWRpbyA9ICgpID0+IHNvdW5kLnVubG9jaygpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIHVubG9ja0F1ZGlvLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tBdWRpbywgeyBvbmNlOiB0cnVlIH0pO1xuXG4gICAgLy8gU2V0dXAgcGxheWVyIGNvdW50IGJ1dHRvbnMgKGJvdGggdGl0bGUgJiBpbi1nYW1lIG1lbnUpXG4gICAgY29uc3QgYmluZFBsYXllckJ0bnMgPSAoc2VsZWN0b3I6IHN0cmluZykgPT4ge1xuICAgICAgZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbChzZWxlY3RvcikuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgICAgIGNvbnN0IHZhbCA9IE51bWJlcigoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnBsYXllcnMpIGFzIDIgfCAzIHwgNDtcbiAgICAgICAgICB0aGlzLnBsYXllckNvdW50ID0gdmFsO1xuICAgICAgICAgIHRoaXMuc2F2ZS5wcmVmZXJyZWRQbGF5ZXJzID0gdmFsO1xuICAgICAgICAgIHNhdmVTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgICAgIHRoaXMuc3luY1NldHVwQnV0dG9ucygpO1xuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH07XG4gICAgYmluZFBsYXllckJ0bnMoJyNzZWctcGxheWVycyAuc2VnLWJ0bicpO1xuICAgIGJpbmRQbGF5ZXJCdG5zKCcjbWVudS1zZWctcGxheWVycyAuc2VnLWJ0bicpO1xuXG4gICAgLy8gU3RhcnQgQ1RBXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMuc3RhcnROZXdNYXRjaCh0aGlzLnBsYXllckNvdW50LCAnYWknKTtcbiAgICB9KTtcblxuICAgIC8vIENvbnRleHR1YWwgZmxvYXRpbmcgaGFuZCBhY3Rpb24gYmFyIGJ1dHRvbnNcbiAgICB0aGlzLmJ0bkdyb3VwQ2FyZHMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHNvdW5kLnVubG9jaygpO1xuICAgICAgdGhpcy5oYW5kbGVHcm91cFNlbGVjdGVkKCk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5EaXNjYXJkQ2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICB0aGlzLmhhbmRsZURpc2NhcmRTZWxlY3RlZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gSGFtYnVyZ2VyIE1lbnUgb3Blbi9jbG9zZVxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGFtYnVyZ2VyJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5vcGVuTWVudSgpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG9wLW5ldy1nYW1lJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5ydWxlc092ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zdGFydE5ld01hdGNoKHRoaXMucGxheWVyQ291bnQsICdhaScpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudS1yZXN1bWUnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5tZW51T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUtc29ydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ3NlbGVjdCcpO1xuICAgICAgdGhpcy5yZXNldFZpZXdpbmdIYW5kVG9TdWl0U29ydCgpO1xuICAgICAgdGhpcy5tZW51T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUtbmV3JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMubWVudU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnN0YXJ0TmV3TWF0Y2godGhpcy5wbGF5ZXJDb3VudCwgJ2FpJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5NZW51U291bmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC51bmxvY2soKTtcbiAgICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlLm11dGVkID0gbXV0ZWQ7XG4gICAgICBzYXZlU2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICAgIHRoaXMudXBkYXRlU291bmRCdXR0b24oKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW1lbnUtcnVsZXMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5tZW51T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucnVsZXNPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gUnVsZXMgbW9kYWxcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRpdGxlLXJ1bGVzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc291bmQudW5sb2NrKCk7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5ydWxlc092ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ydWxlcy1jbG9zZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnJ1bGVzT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIFN1bW1hcnkgYWN0aW9uc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1yb3VuZCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yb3VuZCsrO1xuICAgICAgdGhpcy5zdGFydFJvdW5kKCk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXctbWF0Y2gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3RhcnROZXdNYXRjaCh0aGlzLnBsYXllckNvdW50LCAnYWknKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICghdGhpcy5ydWxlc092ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIHRoaXMucnVsZXNPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9IGVsc2UgaWYgKCF0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgICB0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWRzLnNpemUgPiAwKSB7XG4gICAgICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMub3Blbk1lbnUoKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGlmIChcbiAgICAgICAgICB0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgJiZcbiAgICAgICAgICB0aGlzLnJ1bGVzT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmXG4gICAgICAgICAgdGhpcy5jdXJyZW50UGxheWVySW5kZXggPT09IHRoaXMudmlld2luZ1BsYXllckluZGV4ICYmXG4gICAgICAgICAgdGhpcy50dXJuUGhhc2UgPT09ICdkcmF3J1xuICAgICAgICApIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVIdW1hbkRyYXcoJ3N0b2NrJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb3Blbk1lbnUoKTogdm9pZCB7XG4gICAgdGhpcy5zeW5jU2V0dXBCdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVTb3VuZEJ1dHRvbigpO1xuICAgIGNvbnN0IHZpZXdlciA9IHRoaXMucGxheWVyc1t0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleF07XG4gICAgY29uc3Qgc2NvcmUgPSB2aWV3ZXIgPyB2aWV3ZXIuY3VtdWxhdGl2ZVNjb3JlIDogMDtcbiAgICB0aGlzLm1lbnVTdGF0dXMuaW5uZXJIVE1MID0gYFJvdW5kIDxzdHJvbmc+JHt0aGlzLnJvdW5kfTwvc3Ryb25nPiBcdTIwMjIgV2lsZDogPHN0cm9uZz4ke3JhbmtMYWJlbCh0aGlzLndpbGRSYW5rKX1zIFx1MjYwNTwvc3Ryb25nPiBcdTIwMjIgU2NvcmU6IDxzdHJvbmc+JHtzY29yZX0gcHRzPC9zdHJvbmc+YDtcbiAgICB0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2V0dXBCdXR0b25zKCk6IHZvaWQge1xuICAgIGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNzZWctcGxheWVycyAuc2VnLWJ0biwgI21lbnUtc2VnLXBsYXllcnMgLnNlZy1idG4nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcigoYnRuIGFzIEhUTUxFbGVtZW50KS5kYXRhc2V0LnBsYXllcnMpO1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHZhbCA9PT0gdGhpcy5wbGF5ZXJDb3VudCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNvdW5kQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTWVudVNvdW5kLnRleHRDb250ZW50ID0gc291bmQuaXNNdXRlZCgpID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpdGxlU3RhdHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2F2ZS5tYXRjaGVzUGxheWVkID4gMCkge1xuICAgICAgdGhpcy50aXRsZVN0YXRzLnRleHRDb250ZW50ID0gYE1hdGNoZXMgUGxheWVkOiAke3RoaXMuc2F2ZS5tYXRjaGVzUGxheWVkfSBcdTIwMjIgUm91bmRzIFdvbjogJHt0aGlzLnNhdmUucm91bmRzV29ufWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVTdGF0cy50ZXh0Q29udGVudCA9XG4gICAgICAgICdUYXAgU3RvY2sgb3IgRGlzY2FyZCB0byBkcmF3IFx1MjAyMiBUYXAgY2FyZHMgdG8gR3JvdXAgb3IgRGlzY2FyZCc7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3TWF0Y2gocGxheWVyQ291bnQ6IDIgfCAzIHwgNCwgX21vZGU6IEdhbWVNb2RlID0gJ2FpJyk6IHZvaWQge1xuICAgIHRoaXMucGxheWVyQ291bnQgPSBwbGF5ZXJDb3VudDtcbiAgICB0aGlzLm1vZGUgPSAnYWknO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc2F2ZS5tYXRjaGVzUGxheWVkKys7XG4gICAgc2F2ZVNhdmVEYXRhKHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLnBsYXllcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBsYXllckNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGlzSHVtYW4gPSBpID09PSAwO1xuICAgICAgY29uc3QgbmFtZSA9IGkgPT09IDAgPyAnWW91JyA6IEFJX05BTUVTWyhpIC0gMSkgJSBBSV9OQU1FUy5sZW5ndGhdO1xuICAgICAgdGhpcy5wbGF5ZXJzLnB1c2goe1xuICAgICAgICBpZDogaSxcbiAgICAgICAgbmFtZSxcbiAgICAgICAgaXNIdW1hbixcbiAgICAgICAgYWNjZW50Q29sb3I6IEFWQVRBUl9DT0xPUlNbaSAlIEFWQVRBUl9DT0xPUlMubGVuZ3RoXSxcbiAgICAgICAgaGFuZDogW10sXG4gICAgICAgIGdyb3VwU2l6ZXM6IFtdLFxuICAgICAgICBjdW11bGF0aXZlU2NvcmU6IDAsXG4gICAgICAgIGxhc3RSb3VuZFBvaW50czogMCxcbiAgICAgICAgbGFzdEFjdGlvbjogJycsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1lbnVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRMYXllci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHRoaXMuc3RhcnRSb3VuZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGRlY2sgPSBzaHVmZmxlQ2FyZHMoY3JlYXRlRGVjayh0aGlzLnBsYXllckNvdW50KSk7XG4gICAgdGhpcy5zdG9jayA9IGRlY2s7XG4gICAgdGhpcy5kaXNjYXJkUGlsZSA9IFtdO1xuICAgIHRoaXMuanVzdFBpY2tlZERpc2NhcmRJZCA9IG51bGw7XG4gICAgdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5jbGVhcigpO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLmNsZWFyKCk7XG5cbiAgICAvLyBEZWFsIDIxIGNhcmRzIHRvIGVhY2ggcGxheWVyXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGxheWVycykge1xuICAgICAgcC5oYW5kID0gc29ydENhcmRzQnlTdWl0KHRoaXMuc3RvY2suc3BsaWNlKDAsIDIxKSk7XG4gICAgICBwLmdyb3VwU2l6ZXMgPSBbcC5oYW5kLmxlbmd0aF07XG4gICAgICBwLmxhc3RBY3Rpb24gPSAnJztcbiAgICAgIHAubGFzdFJvdW5kUG9pbnRzID0gMDtcbiAgICB9XG5cbiAgICAvLyBSZXZlYWwgQ3V0IEpva2VyICh3aWxkIHJhbmspXG4gICAgdGhpcy5jdXRKb2tlckNhcmQgPSB0aGlzLnN0b2NrLnBvcCgpID8/IG51bGw7XG4gICAgaWYgKHRoaXMuY3V0Sm9rZXJDYXJkKSB7XG4gICAgICB0aGlzLndpbGRSYW5rID0gdGhpcy5jdXRKb2tlckNhcmQuaXNQcmludGVkSm9rZXJcbiAgICAgICAgPyAxXG4gICAgICAgIDogdGhpcy5jdXRKb2tlckNhcmQucmFuaztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53aWxkUmFuayA9IDE7XG4gICAgfVxuXG4gICAgLy8gQXV0by1ncm91cCB2YWxpZCBzZXF1ZW5jZXMgYW5kIGpva2VycyBpbnRvIHNlcGFyYXRlIGdyb3VwcyBmb3IgaHVtYW4gcGxheWVyc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYXllcnMpIHtcbiAgICAgIGlmICghcC5pc0h1bWFuKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGluaXRpYWwgPSBncm91cEluaXRpYWxTZXF1ZW5jZXNBbmRKb2tlcnMocC5oYW5kLCB0aGlzLndpbGRSYW5rKTtcbiAgICAgIHAuaGFuZCA9IGluaXRpYWwuaGFuZDtcbiAgICAgIHAuZ3JvdXBTaXplcyA9IGluaXRpYWwuZ3JvdXBTaXplcztcbiAgICAgIGlmIChpbml0aWFsLmhhc0dyb3Vwcykge1xuICAgICAgICB0aGlzLmN1c3RvbU9yZGVyZWRQbGF5ZXJzLmFkZChwLmlkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUdXJuIDEgY2FyZCBmYWNlLXVwIHRvIHN0YXJ0IERpc2NhcmQgcGlsZVxuICAgIGNvbnN0IGZpcnN0RGlzY2FyZCA9IHRoaXMuc3RvY2sucG9wKCk7XG4gICAgaWYgKGZpcnN0RGlzY2FyZCkge1xuICAgICAgdGhpcy5kaXNjYXJkUGlsZS5wdXNoKGZpcnN0RGlzY2FyZCk7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50UGxheWVySW5kZXggPSAodGhpcy5yb3VuZCAtIDEpICUgdGhpcy5wbGF5ZXJzLmxlbmd0aDtcbiAgICB0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleCA9IDA7XG5cbiAgICBzb3VuZC5wbGF5KCdzaHVmZmxlJyk7XG4gICAgdGhpcy5iZWdpbkN1cnJlbnRQbGF5ZXJUdXJuKCk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luQ3VycmVudFBsYXllclR1cm4oKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5wbGF5ZXJzW3RoaXMuY3VycmVudFBsYXllckluZGV4XTtcbiAgICB0aGlzLmp1c3RQaWNrZWREaXNjYXJkSWQgPSBudWxsO1xuXG4gICAgaWYgKGFjdGl2ZS5pc0h1bWFuKSB7XG4gICAgICB0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleCA9IHRoaXMuY3VycmVudFBsYXllckluZGV4O1xuICAgICAgdGhpcy50dXJuUGhhc2UgPSAnZHJhdyc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHVyblBoYXNlID0gJ2FpX3RoaW5raW5nJztcbiAgICAgIHRoaXMuYWlTdGVwID0gJ2RyYXcnO1xuICAgICAgdGhpcy5haVRpbWVyID0gMC42NTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoVmlld2luZ0V2YWx1YXRpb24oKTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRBY3Rpb25CYXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzaHVmZmxlRGlzY2FyZEludG9TdG9ja0lmTmVlZGVkKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnN0b2NrLmxlbmd0aCA+IDApIHJldHVybiB0cnVlO1xuICAgIGlmICh0aGlzLmRpc2NhcmRQaWxlLmxlbmd0aCA8PSAxKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgdG9wID0gdGhpcy5kaXNjYXJkUGlsZS5wb3AoKSE7XG4gICAgdGhpcy5zdG9jayA9IHNodWZmbGVDYXJkcyh0aGlzLmRpc2NhcmRQaWxlKTtcbiAgICB0aGlzLmRpc2NhcmRQaWxlID0gW3RvcF07XG4gICAgc291bmQucGxheSgnc2h1ZmZsZScpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVIdW1hbkRyYXcoc291cmNlOiAnc3RvY2snIHwgJ2Rpc2NhcmQnKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdXJyZW50UGxheWVySW5kZXggIT09IHRoaXMudmlld2luZ1BsYXllckluZGV4KSByZXR1cm47XG4gICAgaWYgKHRoaXMudHVyblBoYXNlICE9PSAnZHJhdycpIHJldHVybjtcblxuICAgIGNvbnN0IHBsYXllciA9IHRoaXMucGxheWVyc1t0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gICAgbGV0IGRyYXduOiBDYXJkIHwgdW5kZWZpbmVkO1xuXG4gICAgaWYgKHNvdXJjZSA9PT0gJ3N0b2NrJykge1xuICAgICAgaWYgKCF0aGlzLnJlc2h1ZmZsZURpc2NhcmRJbnRvU3RvY2tJZk5lZWRlZCgpKSB7XG4gICAgICAgIHRoaXMuZW5kUm91bmRBc0RyYXcoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgZHJhd24gPSB0aGlzLnN0b2NrLnBvcCgpO1xuICAgICAgdGhpcy5qdXN0UGlja2VkRGlzY2FyZElkID0gbnVsbDtcbiAgICAgIGlmIChkcmF3bikge1xuICAgICAgICB0aGlzLnRhYmxlLnNwYXduRmxpZ2h0KCdzdG9jaycsICdoYW5kJywgbnVsbCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmRpc2NhcmRQaWxlLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgICAgZHJhd24gPSB0aGlzLmRpc2NhcmRQaWxlLnBvcCgpO1xuICAgICAgdGhpcy5qdXN0UGlja2VkRGlzY2FyZElkID0gZHJhd24gPyBkcmF3bi5pZCA6IG51bGw7XG4gICAgICBpZiAoZHJhd24pIHtcbiAgICAgICAgdGhpcy50YWJsZS5zcGF3bkZsaWdodCgnZGlzY2FyZCcsICdoYW5kJywgZHJhd24pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghZHJhd24pIHJldHVybjtcblxuICAgIHRoaXMudGFibGUucHJpbWVDYXJkVmlzdWFsRnJvbShkcmF3bi5pZCwgc291cmNlKTtcblxuICAgIGNvbnN0IHBsYWNlbWVudCA9IGluc2VydERyYXduQ2FyZEludG9IYW5kKFxuICAgICAgcGxheWVyLmhhbmQsXG4gICAgICBwbGF5ZXIuZ3JvdXBTaXplcyxcbiAgICAgIGRyYXduLFxuICAgICAgdGhpcy53aWxkUmFuayxcbiAgICAgIHRoaXMuY3VzdG9tT3JkZXJlZFBsYXllcnMuaGFzKHBsYXllci5pZClcbiAgICApO1xuICAgIHBsYXllci5oYW5kID0gcGxhY2VtZW50LmhhbmQ7XG4gICAgcGxheWVyLmdyb3VwU2l6ZXMgPSBwbGFjZW1lbnQuZ3JvdXBTaXplcztcbiAgICBpZiAocGxhY2VtZW50Lmhhc0N1c3RvbU9yZGVyKSB7XG4gICAgICB0aGlzLmN1c3RvbU9yZGVyZWRQbGF5ZXJzLmFkZChwbGF5ZXIuaWQpO1xuICAgIH1cblxuICAgIC8vIEtlZXAgdGhlIG5ld2x5IGRyYXduIGNhcmQgcG9wcGVkIHVwIChzZWxlY3RlZCkgc28gdGhlIHBsYXllciBzZWVzIHdoZXJlIGl0IGxhbmRlZFxuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuYWRkKGRyYXduLmlkKTtcblxuICAgIHRoaXMudHVyblBoYXNlID0gJ21lbGRfZGlzY2FyZCc7XG4gICAgc291bmQucGxheSgnZHJhdycpO1xuICAgIGlmIChwbGFjZW1lbnQucGxhY2VkSW50b01lbGRPckpva2VyKSB7XG4gICAgICBzb3VuZC5wbGF5KCdtZWxkJyk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kQWN0aW9uQmFyKCk7XG4gICAgdGhpcy50YWJsZS50cmlnZ2VyU25hcEZlZWRiYWNrKGRyYXduLmlkLCBwbGFjZW1lbnQucGxhY2VkSW50b01lbGRPckpva2VyKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2xpY2tEaXNjYXJkUGlsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCAhPT0gdGhpcy52aWV3aW5nUGxheWVySW5kZXgpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnR1cm5QaGFzZSA9PT0gJ2RyYXcnKSB7XG4gICAgICB0aGlzLmhhbmRsZUh1bWFuRHJhdygnZGlzY2FyZCcpO1xuICAgIH0gZWxzZSBpZiAoXG4gICAgICB0aGlzLnR1cm5QaGFzZSA9PT0gJ21lbGRfZGlzY2FyZCcgJiZcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLnNpemUgPT09IDFcbiAgICApIHtcbiAgICAgIHRoaXMuaGFuZGxlRGlzY2FyZFNlbGVjdGVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUb2dnbGVTZWxlY3RDYXJkKGNhcmRJZDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy50dXJuUGhhc2UgPT09ICdwYXNzX2N1cnRhaW4nIHx8IHRoaXMudHVyblBoYXNlID09PSAncm91bmRfb3ZlcicpIHJldHVybjtcblxuICAgIGNvbnN0IHZpZXdlciA9IHRoaXMucGxheWVyc1t0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleF07XG4gICAgaWYgKCF2aWV3ZXIpIHJldHVybjtcbiAgICBpZiAoIXZpZXdlci5oYW5kLnNvbWUoKGMpID0+IGMuaWQgPT09IGNhcmRJZCkpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkcy5oYXMoY2FyZElkKSkge1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuZGVsZXRlKGNhcmRJZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLmFkZChjYXJkSWQpO1xuICAgIH1cblxuICAgIHNvdW5kLnBsYXkoJ3NlbGVjdCcpO1xuICAgIHRoaXMudXBkYXRlSGFuZEFjdGlvbkJhcigpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWRzLnNpemUgPT09IDApIHJldHVybjtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkcy5jbGVhcigpO1xuICAgIHRoaXMudXBkYXRlSGFuZEFjdGlvbkJhcigpO1xuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc29ydENhcmRzRm9yR3JvdXAoY2FyZHM6IENhcmRbXSk6IENhcmRbXSB7XG4gICAgY29uc3QgaGFzQWNlID0gY2FyZHMuc29tZSgoYykgPT4gIWMuaXNQcmludGVkSm9rZXIgJiYgYy5yYW5rID09PSAxKTtcbiAgICBjb25zdCBoYXNLaW5nT3JRdWVlbiA9IGNhcmRzLnNvbWUoXG4gICAgICAoYykgPT4gIWMuaXNQcmludGVkSm9rZXIgJiYgKGMucmFuayA9PT0gMTIgfHwgYy5yYW5rID09PSAxMylcbiAgICApO1xuICAgIGNvbnN0IGhhc1R3byA9IGNhcmRzLnNvbWUoKGMpID0+ICFjLmlzUHJpbnRlZEpva2VyICYmIGMucmFuayA9PT0gMik7XG4gICAgaWYgKGhhc0FjZSAmJiBoYXNLaW5nT3JRdWVlbiAmJiAhaGFzVHdvKSB7XG4gICAgICByZXR1cm4gWy4uLmNhcmRzXS5zb3J0KChhLCBiKSA9PiB7XG4gICAgICAgIGlmIChhLmlzUHJpbnRlZEpva2VyICE9PSBiLmlzUHJpbnRlZEpva2VyKSByZXR1cm4gYS5pc1ByaW50ZWRKb2tlciA/IDEgOiAtMTtcbiAgICAgICAgY29uc3QgcmEgPSBhLnJhbmsgPT09IDEgPyAxNCA6IGEucmFuaztcbiAgICAgICAgY29uc3QgcmIgPSBiLnJhbmsgPT09IDEgPyAxNCA6IGIucmFuaztcbiAgICAgICAgaWYgKHJhICE9PSByYikgcmV0dXJuIHJhIC0gcmI7XG4gICAgICAgIHJldHVybiBhLmlkIC0gYi5pZDtcbiAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gc29ydENhcmRzQnlTdWl0KGNhcmRzKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR3JvdXBTZWxlY3RlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnR1cm5QaGFzZSA9PT0gJ3Bhc3NfY3VydGFpbicgfHwgdGhpcy50dXJuUGhhc2UgPT09ICdyb3VuZF9vdmVyJykgcmV0dXJuO1xuICAgIGNvbnN0IHZpZXdlciA9IHRoaXMucGxheWVyc1t0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleF07XG4gICAgaWYgKCF2aWV3ZXIgfHwgdGhpcy5zZWxlY3RlZENhcmRJZHMuc2l6ZSA8IDIpIHJldHVybjtcblxuICAgIGNvbnN0IGV4aXN0aW5nU2l6ZXMgPSBub3JtYWxpemVHcm91cFNpemVzKHZpZXdlci5oYW5kLmxlbmd0aCwgdmlld2VyLmdyb3VwU2l6ZXMpO1xuICAgIGNvbnN0IGV4aXN0aW5nR3JvdXBzID0gc2xpY2VIYW5kQnlHcm91cHModmlld2VyLmhhbmQsIGV4aXN0aW5nU2l6ZXMpO1xuXG4gICAgY29uc3QgcGlja2VkOiBDYXJkW10gPSBbXTtcbiAgICBjb25zdCByZW1haW5pbmdHcm91cHM6IENhcmRbXVtdID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGdycCBvZiBleGlzdGluZ0dyb3Vwcykge1xuICAgICAgY29uc3Qga2VwdDogQ2FyZFtdID0gW107XG4gICAgICBmb3IgKGNvbnN0IGMgb2YgZ3JwKSB7XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkcy5oYXMoYy5pZCkpIHtcbiAgICAgICAgICBwaWNrZWQucHVzaChjKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBrZXB0LnB1c2goYyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChrZXB0Lmxlbmd0aCA+IDApIHtcbiAgICAgICAgcmVtYWluaW5nR3JvdXBzLnB1c2goa2VwdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHBpY2tlZC5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICBjb25zdCBuZXdHcm91cCA9IHRoaXMuc29ydENhcmRzRm9yR3JvdXAocGlja2VkKTtcbiAgICBjb25zdCBuZXh0R3JvdXBzID0gWy4uLnJlbWFpbmluZ0dyb3Vwc107XG5cbiAgICAvLyBQbGFjZSB0aGUgbmV3IGdyb3VwIHJpZ2h0IGJlZm9yZSB0aGUgdHJhaWxpbmcgdW5ncm91cGVkIHJlbWFpbmRlciBzbyBmb3JtZWQgZ3JvdXBzIGNvbGxlY3QgY2xlYW5seVxuICAgIGlmIChuZXh0R3JvdXBzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgbmV4dEdyb3Vwcy5wdXNoKG5ld0dyb3VwKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgbmV4dEdyb3Vwcy5sZW5ndGggPT09IDEgfHxcbiAgICAgIG5leHRHcm91cHNbbmV4dEdyb3Vwcy5sZW5ndGggLSAxXS5sZW5ndGggPj0gNFxuICAgICkge1xuICAgICAgbmV4dEdyb3Vwcy5zcGxpY2UobmV4dEdyb3Vwcy5sZW5ndGggLSAxLCAwLCBuZXdHcm91cCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG5leHRHcm91cHMucHVzaChuZXdHcm91cCk7XG4gICAgfVxuXG4gICAgdmlld2VyLmhhbmQgPSBuZXh0R3JvdXBzLmZsYXQoKTtcbiAgICB2aWV3ZXIuZ3JvdXBTaXplcyA9IG5leHRHcm91cHMubWFwKChnKSA9PiBnLmxlbmd0aCk7XG4gICAgdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5hZGQodmlld2VyLmlkKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkcy5jbGVhcigpO1xuXG4gICAgY29uc3QgZ3JvdXBDbGFzc2lmaWNhdGlvbiA9IGNsYXNzaWZ5R3JvdXAobmV3R3JvdXAsIHRoaXMud2lsZFJhbmspO1xuICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kQWN0aW9uQmFyKCk7XG5cbiAgICBpZiAoZ3JvdXBDbGFzc2lmaWNhdGlvbi50eXBlICE9PSAnaW52YWxpZCcpIHtcbiAgICAgIHNvdW5kLnBsYXkoJ21lbGQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQucGxheSgnc2VsZWN0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVEaXNjYXJkU2VsZWN0ZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdXJyZW50UGxheWVySW5kZXggIT09IHRoaXMudmlld2luZ1BsYXllckluZGV4KSByZXR1cm47XG4gICAgaWYgKHRoaXMudHVyblBoYXNlICE9PSAnbWVsZF9kaXNjYXJkJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkcy5zaXplICE9PSAxKSByZXR1cm47XG5cbiAgICBjb25zdCBbY2FyZElkXSA9IEFycmF5LmZyb20odGhpcy5zZWxlY3RlZENhcmRJZHMpO1xuICAgIGNvbnN0IHBsYXllciA9IHRoaXMucGxheWVyc1t0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gICAgY29uc3QgaWR4ID0gcGxheWVyLmhhbmQuZmluZEluZGV4KChjKSA9PiBjLmlkID09PSBjYXJkSWQpO1xuICAgIGlmIChpZHggPCAwKSByZXR1cm47XG5cbiAgICAvLyBQcmV2ZW50IGltbWVkaWF0ZWx5IHRocm93aW5nIGJhY2sgdGhlIGV4YWN0IGNhcmQganVzdCBwaWNrZWQgZnJvbSBEaXNjYXJkXG4gICAgaWYgKFxuICAgICAgdGhpcy5qdXN0UGlja2VkRGlzY2FyZElkICE9PSBudWxsICYmXG4gICAgICBwbGF5ZXIuaGFuZFtpZHhdLmlkID09PSB0aGlzLmp1c3RQaWNrZWREaXNjYXJkSWQgJiZcbiAgICAgIHBsYXllci5oYW5kLmxlbmd0aCA+IDFcbiAgICApIHtcbiAgICAgIHNvdW5kLnBsYXkoJ2ludmFsaWQnKTtcbiAgICAgIHRoaXMudGFibGUudHJpZ2dlckNhcmRTaGFrZShjYXJkSWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3RSZWN0ID0gdGhpcy50YWJsZS5nZXRDYXJkU2xvdFJlY3QoY2FyZElkKTtcbiAgICBjb25zdCBbZGlzY2FyZGVkXSA9IHBsYXllci5oYW5kLnNwbGljZShpZHgsIDEpO1xuXG4gICAgaWYgKHRoaXMuY3VzdG9tT3JkZXJlZFBsYXllcnMuaGFzKHBsYXllci5pZCkpIHtcbiAgICAgIC8vIFJlbW92ZSB0aGUgY2FyZCBmcm9tIGl0cyBzcGVjaWZpYyBncm91cCB3aXRob3V0IGRpc3R1cmJpbmcgb3RoZXIgZ3JvdXBzXG4gICAgICBjb25zdCBzaXplcyA9IG5vcm1hbGl6ZUdyb3VwU2l6ZXMocGxheWVyLmhhbmQubGVuZ3RoICsgMSwgcGxheWVyLmdyb3VwU2l6ZXMpO1xuICAgICAgbGV0IGFjYyA9IDA7XG4gICAgICBmb3IgKGxldCBnID0gMDsgZyA8IHNpemVzLmxlbmd0aDsgZysrKSB7XG4gICAgICAgIGlmIChpZHggPCBhY2MgKyBzaXplc1tnXSkge1xuICAgICAgICAgIHNpemVzW2ddIC09IDE7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgICAgYWNjICs9IHNpemVzW2ddO1xuICAgICAgfVxuICAgICAgY29uc3QgY2xlYW5lZCA9IHNpemVzLmZpbHRlcigocykgPT4gcyA+IDApO1xuICAgICAgcGxheWVyLmdyb3VwU2l6ZXMgPSBjbGVhbmVkLmxlbmd0aCA+IDAgPyBjbGVhbmVkIDogW3BsYXllci5oYW5kLmxlbmd0aF07XG4gICAgfSBlbHNlIHtcbiAgICAgIHBsYXllci5oYW5kID0gc29ydENhcmRzQnlTdWl0KHBsYXllci5oYW5kKTtcbiAgICAgIHBsYXllci5ncm91cFNpemVzID0gW3BsYXllci5oYW5kLmxlbmd0aF07XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRBY3Rpb25CYXIoKTtcbiAgICB0aGlzLmRpc2NhcmRQaWxlLnB1c2goZGlzY2FyZGVkKTtcblxuICAgIHRoaXMudGFibGUuc3Bhd25GbGlnaHQoXG4gICAgICBzbG90UmVjdFxuICAgICAgICA/IHsgeDogc2xvdFJlY3QueCArIHNsb3RSZWN0LncgKiAwLjUsIHk6IHNsb3RSZWN0LnkgKyBzbG90UmVjdC5oICogMC41IH1cbiAgICAgICAgOiAnaGFuZCcsXG4gICAgICAnZGlzY2FyZCcsXG4gICAgICBkaXNjYXJkZWRcbiAgICApO1xuICAgIHNvdW5kLnBsYXkoJ2Rpc2NhcmQnKTtcblxuICAgIC8vIEF1dG9tYXRpY2FsbHkgY2hlY2sgaWYgcmVtYWluaW5nIDIxIGNhcmRzIGZvcm0gYSB2YWxpZCBydW1teSBkZWNsYXJhdGlvbiFcbiAgICBjb25zdCBhdXRvQ2hlY2sgPSBhdXRvR3JvdXBIYW5kKHBsYXllci5oYW5kLCB0aGlzLndpbGRSYW5rKTtcbiAgICBpZiAoYXV0b0NoZWNrLmV2YWx1YXRpb24uaXNWYWxpZERlY2xhcmF0aW9uKSB7XG4gICAgICB0aGlzLmZpbmlzaFJvdW5kV2l0aFdpbm5lcih0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5hZHZhbmNlVG9OZXh0UGxheWVyKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlb3JkZXJDYXJkKFxuICAgIGNhcmRJZDogbnVtYmVyLFxuICAgIHRhcmdldEluZGV4OiBudW1iZXIsXG4gICAgaG92ZXJlZEdyb3VwSW5kZXggPSAtMVxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHZpZXdlciA9IHRoaXMucGxheWVyc1t0aGlzLnZpZXdpbmdQbGF5ZXJJbmRleF07XG4gICAgaWYgKCF2aWV3ZXIpIHJldHVybjtcblxuICAgIGNvbnN0IGZyb21JZHggPSB2aWV3ZXIuaGFuZC5maW5kSW5kZXgoKGMpID0+IGMuaWQgPT09IGNhcmRJZCk7XG4gICAgaWYgKGZyb21JZHggPCAwKSByZXR1cm47XG5cbiAgICBjb25zdCBtb3ZlZENhcmQgPSB2aWV3ZXIuaGFuZFtmcm9tSWR4XTtcbiAgICBjb25zdCBncm91cHMgPSBzcGxpdEdyb3Vwc0Zvck1hdGNoaW5nKFxuICAgICAgdmlld2VyLmhhbmQsXG4gICAgICB2aWV3ZXIuZ3JvdXBTaXplcyxcbiAgICAgIHRoaXMud2lsZFJhbmtcbiAgICApO1xuXG4gICAgLy8gRmluZCB3aGljaCBsb2dpY2FsIGdyb3VwIGN1cnJlbnRseSBob2xkcyB0aGUgZHJhZ2dlZCBjYXJkXG4gICAgbGV0IHNvdXJjZUdyb3VwSW5kZXggPSAwO1xuICAgIGxldCBncm91cEFjYyA9IDA7XG4gICAgZm9yIChsZXQgZyA9IDA7IGcgPCBncm91cHMubGVuZ3RoOyBnKyspIHtcbiAgICAgIGlmIChmcm9tSWR4IDwgZ3JvdXBBY2MgKyBncm91cHNbZ10ubGVuZ3RoKSB7XG4gICAgICAgIHNvdXJjZUdyb3VwSW5kZXggPSBnO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGdyb3VwQWNjICs9IGdyb3Vwc1tnXS5sZW5ndGg7XG4gICAgfVxuXG4gICAgY29uc3QgbWF0Y2ggPSBmaW5kTWF0Y2hpbmdHcm91cEZvckNhcmQoXG4gICAgICBtb3ZlZENhcmQsXG4gICAgICBncm91cHMsXG4gICAgICBzb3VyY2VHcm91cEluZGV4LFxuICAgICAgdGhpcy53aWxkUmFuayxcbiAgICAgIGhvdmVyZWRHcm91cEluZGV4XG4gICAgKTtcblxuICAgIGlmIChtYXRjaCkge1xuICAgICAgLy8gU25hcCBkaXJlY3RseSBpbnRvIHRoZSBtYXRjaGluZyBzZXQgb3Igc2VxdWVuY2UgYW5kIHNvcnQgaXQgY2xlYW5seVxuICAgICAgY29uc3Qgc3JjR3JvdXAgPSBncm91cHNbc291cmNlR3JvdXBJbmRleF07XG4gICAgICBjb25zdCBsb2NhbElkeCA9IHNyY0dyb3VwLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY2FyZElkKTtcbiAgICAgIGlmIChsb2NhbElkeCA+PSAwKSBzcmNHcm91cC5zcGxpY2UobG9jYWxJZHgsIDEpO1xuXG4gICAgICBncm91cHNbbWF0Y2guZ3JvdXBJbmRleF0gPSBzb3J0Q2FyZHNGb3JNZWxkKFtcbiAgICAgICAgLi4uZ3JvdXBzW21hdGNoLmdyb3VwSW5kZXhdLFxuICAgICAgICBtb3ZlZENhcmQsXG4gICAgICBdKTtcblxuICAgICAgY29uc3Qgbm9uRW1wdHkgPSBncm91cHMuZmlsdGVyKChnKSA9PiBnLmxlbmd0aCA+IDApO1xuICAgICAgdmlld2VyLmhhbmQgPSBub25FbXB0eS5mbGF0KCk7XG4gICAgICB2aWV3ZXIuZ3JvdXBTaXplcyA9IG5vbkVtcHR5Lm1hcCgoZykgPT4gZy5sZW5ndGgpO1xuICAgICAgdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5hZGQodmlld2VyLmlkKTtcblxuICAgICAgLy8gS2VlcCB0aGUgbW92ZWQgY2FyZCBwb3BwZWQgdXAgc28gdGhlIHBsYXllciBjbGVhcmx5IHNlZXMgd2hlcmUgaXQgbGFuZGVkXG4gICAgICB0aGlzLnNlbGVjdGVkQ2FyZElkcy5jbGVhcigpO1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuYWRkKGNhcmRJZCk7XG5cbiAgICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gICAgICB0aGlzLnVwZGF0ZUhhbmRBY3Rpb25CYXIoKTtcbiAgICAgIHRoaXMudGFibGUudHJpZ2dlclNuYXBGZWVkYmFjayhjYXJkSWQsIHRydWUpO1xuICAgICAgc291bmQucGxheSgnbWVsZCcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChcbiAgICAgIGhvdmVyZWRHcm91cEluZGV4ID49IDAgJiZcbiAgICAgIGhvdmVyZWRHcm91cEluZGV4ICE9PSBzb3VyY2VHcm91cEluZGV4ICYmXG4gICAgICBob3ZlcmVkR3JvdXBJbmRleCA8IGdyb3Vwcy5sZW5ndGhcbiAgICApIHtcbiAgICAgIC8vIENvbXB1dGUgZGVzdGluYXRpb24gZ3JvdXAncyBzdGFydGluZyBoYW5kIGluZGV4IGJlZm9yZSByZW1vdmluZyBtb3ZlZENhcmRcbiAgICAgIGxldCBkZXN0R3JvdXBTdGFydElkeCA9IDA7XG4gICAgICBmb3IgKGxldCBnID0gMDsgZyA8IGhvdmVyZWRHcm91cEluZGV4OyBnKyspIHtcbiAgICAgICAgZGVzdEdyb3VwU3RhcnRJZHggKz0gZ3JvdXBzW2ddLmxlbmd0aDtcbiAgICAgIH1cblxuICAgICAgLy8gRHJvcHBlZCBvbnRvIGEgZGlmZmVyZW50IHRhcmdldCBncm91cCAtPiBtb3ZlIGRpcmVjdGx5IGludG8gdGhhdCBncm91cCBhdCB0aGUgY2hvc2VuIHNsb3RcbiAgICAgIGNvbnN0IHNyY0dyb3VwID0gZ3JvdXBzW3NvdXJjZUdyb3VwSW5kZXhdO1xuICAgICAgY29uc3QgbG9jYWxJZHggPSBzcmNHcm91cC5maW5kSW5kZXgoKGMpID0+IGMuaWQgPT09IGNhcmRJZCk7XG4gICAgICBpZiAobG9jYWxJZHggPj0gMCkgc3JjR3JvdXAuc3BsaWNlKGxvY2FsSWR4LCAxKTtcblxuICAgICAgY29uc3QgZGVzdEdyb3VwID0gZ3JvdXBzW2hvdmVyZWRHcm91cEluZGV4XTtcbiAgICAgIGNvbnN0IGxvY2FsSW5zZXJ0SWR4ID0gTWF0aC5tYXgoXG4gICAgICAgIDAsXG4gICAgICAgIE1hdGgubWluKGRlc3RHcm91cC5sZW5ndGgsIHRhcmdldEluZGV4IC0gZGVzdEdyb3VwU3RhcnRJZHgpXG4gICAgICApO1xuICAgICAgZGVzdEdyb3VwLnNwbGljZShsb2NhbEluc2VydElkeCwgMCwgbW92ZWRDYXJkKTtcblxuICAgICAgY29uc3Qgbm9uRW1wdHkgPSBncm91cHMuZmlsdGVyKChnKSA9PiBnLmxlbmd0aCA+IDApO1xuICAgICAgdmlld2VyLmhhbmQgPSBub25FbXB0eS5mbGF0KCk7XG4gICAgICB2aWV3ZXIuZ3JvdXBTaXplcyA9IG5vbkVtcHR5Lm1hcCgoZykgPT4gZy5sZW5ndGgpO1xuICAgICAgdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5hZGQodmlld2VyLmlkKTtcblxuICAgICAgLy8gS2VlcCB0aGUgbW92ZWQgY2FyZCBwb3BwZWQgdXAgZm9yIGNsZWFyIHZpc3VhbCBmZWVkYmFja1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuY2xlYXIoKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLmFkZChjYXJkSWQpO1xuXG4gICAgICBjb25zdCBwcmV2TWVsZGVkQ291bnQgPSB0aGlzLmNhY2hlZE1lbGRlZElkcy5zaXplO1xuICAgICAgdGhpcy5yZWZyZXNoVmlld2luZ0V2YWx1YXRpb24oKTtcbiAgICAgIHRoaXMudXBkYXRlSGFuZEFjdGlvbkJhcigpO1xuICAgICAgY29uc3QgZm9ybWVkTWVsZCA9IHRoaXMuY2FjaGVkTWVsZGVkSWRzLnNpemUgPiBwcmV2TWVsZGVkQ291bnQ7XG4gICAgICB0aGlzLnRhYmxlLnRyaWdnZXJTbmFwRmVlZGJhY2soY2FyZElkLCBmb3JtZWRNZWxkKTtcbiAgICAgIHNvdW5kLnBsYXkoZm9ybWVkTWVsZCA/ICdtZWxkJyA6ICdzZWxlY3QnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGYWxsYmFjazogbWFudWFsIHJlb3JkZXIgd2l0aGluIHRoZSBzYW1lIGdyb3VwXG4gICAgY29uc3Qgb2xkTGVuID0gdmlld2VyLmhhbmQubGVuZ3RoO1xuICAgIGNvbnN0IHNpemVzID0gbm9ybWFsaXplR3JvdXBTaXplcyhvbGRMZW4sIHZpZXdlci5ncm91cFNpemVzKTtcblxuICAgIGxldCBhY2MgPSAwO1xuICAgIGZvciAobGV0IGcgPSAwOyBnIDwgc2l6ZXMubGVuZ3RoOyBnKyspIHtcbiAgICAgIGlmIChmcm9tSWR4IDwgYWNjICsgc2l6ZXNbZ10pIHtcbiAgICAgICAgc2l6ZXNbZ10gLT0gMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBhY2MgKz0gc2l6ZXNbZ107XG4gICAgfVxuICAgIGNvbnN0IGNsZWFuU2l6ZXMgPSBzaXplcy5maWx0ZXIoKHMpID0+IHMgPiAwKTtcblxuICAgIGNvbnN0IFttb3ZlZF0gPSB2aWV3ZXIuaGFuZC5zcGxpY2UoZnJvbUlkeCwgMSk7XG4gICAgY29uc3QgYWRqdXN0ZWQgPSB0YXJnZXRJbmRleCA+IGZyb21JZHggPyB0YXJnZXRJbmRleCAtIDEgOiB0YXJnZXRJbmRleDtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odmlld2VyLmhhbmQubGVuZ3RoLCBhZGp1c3RlZCkpO1xuICAgIHZpZXdlci5oYW5kLnNwbGljZShjbGFtcGVkLCAwLCBtb3ZlZCk7XG5cbiAgICBpZiAoY2xlYW5TaXplcy5sZW5ndGggPT09IDApIHtcbiAgICAgIHZpZXdlci5ncm91cFNpemVzID0gW3ZpZXdlci5oYW5kLmxlbmd0aF07XG4gICAgfSBlbHNlIHtcbiAgICAgIGxldCB0YXJnZXRBY2MgPSAwO1xuICAgICAgbGV0IHBsYWNlZCA9IGZhbHNlO1xuICAgICAgZm9yIChsZXQgZyA9IDA7IGcgPCBjbGVhblNpemVzLmxlbmd0aDsgZysrKSB7XG4gICAgICAgIGlmIChjbGFtcGVkIDw9IHRhcmdldEFjYyArIGNsZWFuU2l6ZXNbZ10pIHtcbiAgICAgICAgICBjbGVhblNpemVzW2ddICs9IDE7XG4gICAgICAgICAgcGxhY2VkID0gdHJ1ZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgICB0YXJnZXRBY2MgKz0gY2xlYW5TaXplc1tnXTtcbiAgICAgIH1cbiAgICAgIGlmICghcGxhY2VkKSB7XG4gICAgICAgIGNsZWFuU2l6ZXNbY2xlYW5TaXplcy5sZW5ndGggLSAxXSArPSAxO1xuICAgICAgfVxuICAgICAgdmlld2VyLmdyb3VwU2l6ZXMgPSBjbGVhblNpemVzO1xuICAgIH1cblxuICAgIHRoaXMuY3VzdG9tT3JkZXJlZFBsYXllcnMuYWRkKHZpZXdlci5pZCk7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkcy5hZGQoY2FyZElkKTtcblxuICAgIGNvbnN0IHByZXZNZWxkZWRDb3VudCA9IHRoaXMuY2FjaGVkTWVsZGVkSWRzLnNpemU7XG4gICAgdGhpcy5yZWZyZXNoVmlld2luZ0V2YWx1YXRpb24oKTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRBY3Rpb25CYXIoKTtcblxuICAgIGlmICh0aGlzLmNhY2hlZE1lbGRlZElkcy5zaXplID4gcHJldk1lbGRlZENvdW50KSB7XG4gICAgICB0aGlzLnRhYmxlLnRyaWdnZXJTbmFwRmVlZGJhY2soY2FyZElkLCB0cnVlKTtcbiAgICAgIHNvdW5kLnBsYXkoJ21lbGQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50YWJsZS50cmlnZ2VyU25hcEZlZWRiYWNrKGNhcmRJZCwgZmFsc2UpO1xuICAgICAgc291bmQucGxheSgnc2VsZWN0Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNldFZpZXdpbmdIYW5kVG9TdWl0U29ydCgpOiB2b2lkIHtcbiAgICBjb25zdCB2aWV3ZXIgPSB0aGlzLnBsYXllcnNbdGhpcy52aWV3aW5nUGxheWVySW5kZXhdO1xuICAgIGlmICghdmlld2VyKSByZXR1cm47XG4gICAgdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5kZWxldGUodmlld2VyLmlkKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkcy5jbGVhcigpO1xuICAgIHZpZXdlci5oYW5kID0gc29ydENhcmRzQnlTdWl0KHZpZXdlci5oYW5kKTtcbiAgICB2aWV3ZXIuZ3JvdXBTaXplcyA9IFt2aWV3ZXIuaGFuZC5sZW5ndGhdO1xuICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kQWN0aW9uQmFyKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhbmRBY3Rpb25CYXIoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLnNlbGVjdGVkQ2FyZElkcy5zaXplO1xuICAgIGNvbnN0IGlzUGxheWluZyA9XG4gICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICB0aGlzLnR1cm5QaGFzZSAhPT0gJ3Bhc3NfY3VydGFpbicgJiZcbiAgICAgIHRoaXMudHVyblBoYXNlICE9PSAncm91bmRfb3Zlcic7XG5cbiAgICBpZiAoIWlzUGxheWluZyB8fCBjb3VudCA9PT0gMCkge1xuICAgICAgdGhpcy5oYW5kQWN0aW9uQmFyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5Hcm91cENhcmRzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5EaXNjYXJkQ2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGFuZEFjdGlvbkhpbnQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY2FuRGlzY2FyZCA9XG4gICAgICB0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCA9PT0gdGhpcy52aWV3aW5nUGxheWVySW5kZXggJiZcbiAgICAgIHRoaXMudHVyblBoYXNlID09PSAnbWVsZF9kaXNjYXJkJyAmJlxuICAgICAgY291bnQgPT09IDE7XG4gICAgY29uc3QgY2FuR3JvdXAgPSBjb3VudCA+PSAyO1xuXG4gICAgdGhpcy5idG5Hcm91cENhcmRzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFjYW5Hcm91cCk7XG4gICAgaWYgKGNhbkdyb3VwKSB7XG4gICAgICB0aGlzLmJ0bkdyb3VwQ2FyZHMudGV4dENvbnRlbnQgPSBgR3JvdXAgKCR7Y291bnR9KWA7XG4gICAgfVxuXG4gICAgdGhpcy5idG5EaXNjYXJkQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhY2FuRGlzY2FyZCk7XG4gICAgdGhpcy5oYW5kQWN0aW9uSGludC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBjYW5Hcm91cCB8fCBjYW5EaXNjYXJkKTtcblxuICAgIHRoaXMuaGFuZEFjdGlvbkJhci5zdHlsZS50b3AgPSBgJHt0aGlzLnRhYmxlLmdldEFjdGlvbkJhclkoKX1weGA7XG4gICAgdGhpcy5oYW5kQWN0aW9uQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0UGxheWVyKCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFBsYXllckluZGV4ID1cbiAgICAgICh0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCArIDEpICUgdGhpcy5wbGF5ZXJzLmxlbmd0aDtcbiAgICB0aGlzLmJlZ2luQ3VycmVudFBsYXllclR1cm4oKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcEFpKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50dXJuUGhhc2UgIT09ICdhaV90aGlua2luZycpIHJldHVybjtcbiAgICB0aGlzLmFpVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuYWlUaW1lciA+IDApIHJldHVybjtcblxuICAgIGNvbnN0IGFpID0gdGhpcy5wbGF5ZXJzW3RoaXMuY3VycmVudFBsYXllckluZGV4XTtcbiAgICBpZiAoIWFpIHx8IGFpLmlzSHVtYW4pIHJldHVybjtcblxuICAgIGlmICh0aGlzLmFpU3RlcCA9PT0gJ2RyYXcnKSB7XG4gICAgICBjb25zdCB0b3BEaXNjYXJkID1cbiAgICAgICAgdGhpcy5kaXNjYXJkUGlsZS5sZW5ndGggPiAwXG4gICAgICAgICAgPyB0aGlzLmRpc2NhcmRQaWxlW3RoaXMuZGlzY2FyZFBpbGUubGVuZ3RoIC0gMV1cbiAgICAgICAgICA6IG51bGw7XG4gICAgICBjb25zdCBkZWNpc2lvbiA9IGRlY2lkZUFpRHJhdyhhaS5oYW5kLCB0b3BEaXNjYXJkLCB0aGlzLndpbGRSYW5rKTtcblxuICAgICAgaWYgKGRlY2lzaW9uLnNvdXJjZSA9PT0gJ2Rpc2NhcmQnICYmIHRvcERpc2NhcmQpIHtcbiAgICAgICAgY29uc3QgcGlja2VkID0gdGhpcy5kaXNjYXJkUGlsZS5wb3AoKSE7XG4gICAgICAgIGFpLmhhbmQucHVzaChwaWNrZWQpO1xuICAgICAgICB0aGlzLmp1c3RQaWNrZWREaXNjYXJkSWQgPSBwaWNrZWQuaWQ7XG4gICAgICAgIHRoaXMudGFibGUuc3Bhd25GbGlnaHQoXG4gICAgICAgICAgJ2Rpc2NhcmQnLFxuICAgICAgICAgIHsgc2VhdEluZGV4OiB0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCB9LFxuICAgICAgICAgIHBpY2tlZFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKCF0aGlzLnJlc2h1ZmZsZURpc2NhcmRJbnRvU3RvY2tJZk5lZWRlZCgpKSB7XG4gICAgICAgICAgdGhpcy5lbmRSb3VuZEFzRHJhdygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkcmF3biA9IHRoaXMuc3RvY2sucG9wKCkhO1xuICAgICAgICBhaS5oYW5kLnB1c2goZHJhd24pO1xuICAgICAgICB0aGlzLmp1c3RQaWNrZWREaXNjYXJkSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnRhYmxlLnNwYXduRmxpZ2h0KFxuICAgICAgICAgICdzdG9jaycsXG4gICAgICAgICAgeyBzZWF0SW5kZXg6IHRoaXMuY3VycmVudFBsYXllckluZGV4IH0sXG4gICAgICAgICAgbnVsbFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICBzb3VuZC5wbGF5KCdkcmF3Jyk7XG4gICAgICB0aGlzLmFpU3RlcCA9ICdkaXNjYXJkJztcbiAgICAgIHRoaXMuYWlUaW1lciA9IDAuNjtcbiAgICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZGVjaXNpb24gPSBkZWNpZGVBaURpc2NhcmQoXG4gICAgICAgIGFpLmhhbmQsXG4gICAgICAgIHRoaXMud2lsZFJhbmssXG4gICAgICAgIHRoaXMuanVzdFBpY2tlZERpc2NhcmRJZCA/PyB1bmRlZmluZWRcbiAgICAgICk7XG4gICAgICBhaS5oYW5kID0gZGVjaXNpb24ubmV3SGFuZDtcbiAgICAgIGFpLmdyb3VwU2l6ZXMgPSBkZWNpc2lvbi5uZXdHcm91cFNpemVzO1xuICAgICAgdGhpcy5kaXNjYXJkUGlsZS5wdXNoKGRlY2lzaW9uLmRpc2NhcmRDYXJkKTtcbiAgICAgIHRoaXMudGFibGUuc3Bhd25GbGlnaHQoXG4gICAgICAgIHsgc2VhdEluZGV4OiB0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCB9LFxuICAgICAgICAnZGlzY2FyZCcsXG4gICAgICAgIGRlY2lzaW9uLmRpc2NhcmRDYXJkXG4gICAgICApO1xuXG4gICAgICBpZiAoZGVjaXNpb24uZGVjbGFyZSkge1xuICAgICAgICB0aGlzLmZpbmlzaFJvdW5kV2l0aFdpbm5lcih0aGlzLmN1cnJlbnRQbGF5ZXJJbmRleCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5wbGF5KCdkaXNjYXJkJyk7XG4gICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dFBsYXllcigpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoUm91bmRXaXRoV2lubmVyKHdpbm5lcklkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50dXJuUGhhc2UgPSAncm91bmRfb3Zlcic7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRBY3Rpb25CYXIoKTtcbiAgICBzb3VuZC5wbGF5KCd3aW4nKTtcbiAgICB0aGlzLnRhYmxlLnNwYXduQ2VsZWJyYXRpb24odW5kZWZpbmVkLCB1bmRlZmluZWQsIDQ2KTtcblxuICAgIGNvbnN0IHdpbm5lciA9IHRoaXMucGxheWVyc1t3aW5uZXJJZHhdO1xuICAgIGlmICh3aW5uZXIuaXNIdW1hbiAmJiB0aGlzLm1vZGUgPT09ICdhaScpIHtcbiAgICAgIHRoaXMuc2F2ZS5yb3VuZHNXb24rKztcbiAgICAgIHNhdmVTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIH1cblxuICAgIGNvbnN0IGVudHJpZXM6IFJvdW5kU3VtbWFyeUVudHJ5W10gPSB0aGlzLnBsYXllcnMubWFwKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGlzV2lubmVyID0gaWR4ID09PSB3aW5uZXJJZHg7XG4gICAgICBjb25zdCBncm91cGVkID0gYXV0b0dyb3VwSGFuZChwLmhhbmQsIHRoaXMud2lsZFJhbmspO1xuICAgICAgcC5sYXN0RXZhbHVhdGlvbiA9IGdyb3VwZWQuZXZhbHVhdGlvbjtcblxuICAgICAgY29uc3QgcHRzID0gaXNXaW5uZXIgPyAwIDogZ3JvdXBlZC5ldmFsdWF0aW9uLmNhcHBlZFBvaW50cztcbiAgICAgIHAubGFzdFJvdW5kUG9pbnRzID0gcHRzO1xuICAgICAgcC5jdW11bGF0aXZlU2NvcmUgKz0gcHRzO1xuXG4gICAgICByZXR1cm4ge1xuICAgICAgICBwbGF5ZXJJZDogcC5pZCxcbiAgICAgICAgbmFtZTogcC5uYW1lLFxuICAgICAgICBpc1dpbm5lcixcbiAgICAgICAgcm91bmRQb2ludHM6IHB0cyxcbiAgICAgICAgY3VtdWxhdGl2ZVNjb3JlOiBwLmN1bXVsYXRpdmVTY29yZSxcbiAgICAgICAgZXZhbHVhdGlvbjogZ3JvdXBlZC5ldmFsdWF0aW9uLFxuICAgICAgfTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHdpblRpdGxlID1cbiAgICAgIHdpbm5lci5uYW1lID09PSAnWW91J1xuICAgICAgICA/IGBSb3VuZCAke3RoaXMucm91bmR9IFx1MjAxNCBZb3UgV2luIWBcbiAgICAgICAgOiBgUm91bmQgJHt0aGlzLnJvdW5kfSBcdTIwMTQgJHt3aW5uZXIubmFtZX0gV2lucyFgO1xuICAgIHRoaXMucmVuZGVyUm91bmRTdW1tYXJ5KFxuICAgICAgd2luVGl0bGUsXG4gICAgICBgV2lsZCBSYW5rOiAke3JhbmtMYWJlbCh0aGlzLndpbGRSYW5rKX1zIFx1MjAyMiBMb3dlc3QgY3VtdWxhdGl2ZSBzY29yZSBsZWFkcyB0aGUgbWF0Y2guYCxcbiAgICAgIGVudHJpZXNcbiAgICApO1xuICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIGVuZFJvdW5kQXNEcmF3KCk6IHZvaWQge1xuICAgIHRoaXMudHVyblBoYXNlID0gJ3JvdW5kX292ZXInO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWRzLmNsZWFyKCk7XG4gICAgdGhpcy51cGRhdGVIYW5kQWN0aW9uQmFyKCk7XG4gICAgY29uc3QgZW50cmllczogUm91bmRTdW1tYXJ5RW50cnlbXSA9IHRoaXMucGxheWVycy5tYXAoKHApID0+IHtcbiAgICAgIGNvbnN0IGdyb3VwZWQgPSBhdXRvR3JvdXBIYW5kKHAuaGFuZCwgdGhpcy53aWxkUmFuayk7XG4gICAgICBwLmxhc3RFdmFsdWF0aW9uID0gZ3JvdXBlZC5ldmFsdWF0aW9uO1xuICAgICAgY29uc3QgcHRzID0gZ3JvdXBlZC5ldmFsdWF0aW9uLmNhcHBlZFBvaW50cztcbiAgICAgIHAubGFzdFJvdW5kUG9pbnRzID0gcHRzO1xuICAgICAgcC5jdW11bGF0aXZlU2NvcmUgKz0gcHRzO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgcGxheWVySWQ6IHAuaWQsXG4gICAgICAgIG5hbWU6IHAubmFtZSxcbiAgICAgICAgaXNXaW5uZXI6IGZhbHNlLFxuICAgICAgICByb3VuZFBvaW50czogcHRzLFxuICAgICAgICBjdW11bGF0aXZlU2NvcmU6IHAuY3VtdWxhdGl2ZVNjb3JlLFxuICAgICAgICBldmFsdWF0aW9uOiBncm91cGVkLmV2YWx1YXRpb24sXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZW5kZXJSb3VuZFN1bW1hcnkoXG4gICAgICBgUm91bmQgJHt0aGlzLnJvdW5kfSBcdTIwMTQgU3RvY2sgRXhoYXVzdGVkYCxcbiAgICAgICdBbGwgcGxheWVycyBzY29yZSB0aGVpciByZW1haW5pbmcgdW5tZWxkZWQgZGVhZHdvb2QgKGNhcHBlZCBhdCA4MCkuJyxcbiAgICAgIGVudHJpZXNcbiAgICApO1xuICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU1pbmlDYXJkRWxlbWVudChjYXJkOiBDYXJkKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGNvbnN0IHdpbGQgPSBpc1dpbGRDYXJkKGNhcmQsIHRoaXMud2lsZFJhbmspO1xuICAgIGNvbnN0IGlzUmVkID0gY2FyZC5zdWl0ID09PSAnSCcgfHwgY2FyZC5zdWl0ID09PSAnRCc7XG5cbiAgICBsZXQgY2xzID0gJ21pbmktY2FyZCc7XG4gICAgaWYgKGNhcmQuaXNQcmludGVkSm9rZXIpIHtcbiAgICAgIGNscyArPSAnIGpva2VyJztcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKGlzUmVkKSBjbHMgKz0gJyByZWQnO1xuICAgICAgaWYgKHdpbGQpIGNscyArPSAnIHdpbGQnO1xuICAgIH1cbiAgICBlbC5jbGFzc05hbWUgPSBjbHM7XG5cbiAgICBpZiAoY2FyZC5pc1ByaW50ZWRKb2tlcikge1xuICAgICAgZWwudGV4dENvbnRlbnQgPSAnXHUyNjA1SktSJztcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKGNhcmQuc3VpdCA9PT0gJ0MnKSB7XG4gICAgICAgIGVsLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHJhbmtMYWJlbChjYXJkLnJhbmspKSk7XG4gICAgICAgIGNvbnN0IHN2Z05TID0gJ2h0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnJztcbiAgICAgICAgY29uc3Qgc3ZnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudE5TKHN2Z05TLCAnc3ZnJyk7XG4gICAgICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ3ZpZXdCb3gnLCAnLTEgLTEgMiAyJyk7XG4gICAgICAgIHN2Zy5zZXRBdHRyaWJ1dGUoJ2NsYXNzJywgJ21pbmktY2FyZC1jbHViLXN2ZycpO1xuICAgICAgICBzdmcuc2V0QXR0cmlidXRlKCdhcmlhLWhpZGRlbicsICd0cnVlJyk7XG4gICAgICAgIGNvbnN0IHBhdGggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50TlMoc3ZnTlMsICdwYXRoJyk7XG4gICAgICAgIHBhdGguc2V0QXR0cmlidXRlKFxuICAgICAgICAgICdkJyxcbiAgICAgICAgICAnTSAtMC4zMjggLTAuMjY5IEEgMC4zOCAwLjM4IDAgMSAxIDAuMzI4IC0wLjI2OSBBIDAuMzggMC4zOCAwIDEgMSAwLjE0NSAwLjM2MiBRIDAuMDggMC42NCAwLjM0IDAuODYgTCAtMC4zNCAwLjg2IFEgLTAuMDggMC42NCAtMC4xNDUgMC4zNjIgQSAwLjM4IDAuMzggMCAxIDEgLTAuMzI4IC0wLjI2OSBaJ1xuICAgICAgICApO1xuICAgICAgICBzdmcuYXBwZW5kQ2hpbGQocGF0aCk7XG4gICAgICAgIGVsLmFwcGVuZENoaWxkKHN2Zyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlbC50ZXh0Q29udGVudCA9IGAke3JhbmtMYWJlbChjYXJkLnJhbmspfSR7U1VJVF9TWU1CT0xbY2FyZC5zdWl0XX1gO1xuICAgICAgfVxuICAgICAgaWYgKHdpbGQpIHtcbiAgICAgICAgY29uc3Qgc3RhciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgc3Rhci5jbGFzc05hbWUgPSAnbWluaS1jYXJkLXdpbGQtc3Rhcic7XG4gICAgICAgIHN0YXIudGV4dENvbnRlbnQgPSAnXHUyNjA1JztcbiAgICAgICAgZWwuYXBwZW5kQ2hpbGQoc3Rhcik7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUm91bmRTdW1tYXJ5KFxuICAgIHRpdGxlOiBzdHJpbmcsXG4gICAgc3VidGl0bGU6IHN0cmluZyxcbiAgICBlbnRyaWVzOiBSb3VuZFN1bW1hcnlFbnRyeVtdXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gdGl0bGU7XG4gICAgdGhpcy5zdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSBzdWJ0aXRsZTtcbiAgICB0aGlzLnN1bW1hcnlCb2R5LmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBlbnRyeSBvZiBlbnRyaWVzKSB7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzdW1tYXJ5LXBsYXllciR7ZW50cnkuaXNXaW5uZXIgPyAnIHdpbm5lcicgOiAnJ31gO1xuXG4gICAgICBjb25zdCB0b3AgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRvcC5jbGFzc05hbWUgPSAnc3VtbWFyeS1yb3ctdG9wJztcblxuICAgICAgY29uc3QgbmFtZVNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBuYW1lU3Bhbi5jbGFzc05hbWUgPSAnc3VtbWFyeS1uYW1lJztcbiAgICAgIG5hbWVTcGFuLnRleHRDb250ZW50ID0gYCR7ZW50cnkuaXNXaW5uZXIgPyAnXHVEODNDXHVERkM2ICcgOiAnJ30ke2VudHJ5Lm5hbWV9YDtcblxuICAgICAgY29uc3Qgc2NvcmVzU3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHNjb3Jlc1NwYW4uY2xhc3NOYW1lID0gJ3N1bW1hcnktc2NvcmVzJztcbiAgICAgIGNvbnN0IGNhcHBlZE5vdGUgPVxuICAgICAgICAhZW50cnkuaXNXaW5uZXIgJiYgZW50cnkuZXZhbHVhdGlvbi5kZWFkd29vZFBvaW50cyA+IDgwXG4gICAgICAgICAgPyBgIChjYXBwZWQgZnJvbSAke2VudHJ5LmV2YWx1YXRpb24uZGVhZHdvb2RQb2ludHN9KWBcbiAgICAgICAgICA6ICcnO1xuICAgICAgc2NvcmVzU3Bhbi5pbm5lckhUTUwgPSBgUm91bmQ6IDxzdHJvbmc+KyR7ZW50cnkucm91bmRQb2ludHN9IHB0czwvc3Ryb25nPiR7Y2FwcGVkTm90ZX0gJm5ic3A7fCZuYnNwOyBUb3RhbDogPHN0cm9uZz4ke2VudHJ5LmN1bXVsYXRpdmVTY29yZX0gcHRzPC9zdHJvbmc+YDtcblxuICAgICAgdG9wLmFwcGVuZENoaWxkKG5hbWVTcGFuKTtcbiAgICAgIHRvcC5hcHBlbmRDaGlsZChzY29yZXNTcGFuKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQodG9wKTtcblxuICAgICAgY29uc3Qgc2VjdGlvbnMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNlY3Rpb25zLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXNlY3Rpb25zJztcblxuICAgICAgY29uc3QgZ3JvdXBlZE1lbGRzID0gZW50cnkuZXZhbHVhdGlvbi5ncm91cHMuZmlsdGVyKFxuICAgICAgICAoZykgPT4gZy50eXBlICE9PSAnaW52YWxpZCdcbiAgICAgICk7XG4gICAgICBjb25zdCB1bmdyb3VwZWRDYXJkcyA9IGVudHJ5LmV2YWx1YXRpb24uZ3JvdXBzXG4gICAgICAgIC5maWx0ZXIoKGcpID0+IGcudHlwZSA9PT0gJ2ludmFsaWQnKVxuICAgICAgICAuZmxhdE1hcCgoZykgPT4gZy5jYXJkcyk7XG5cbiAgICAgIGNvbnN0IGhhc1B1cmUgPSBlbnRyeS5ldmFsdWF0aW9uLnB1cmVTZXFDb3VudCA+PSAxO1xuICAgICAgY29uc3QgaGFzVHdvU2VxID1cbiAgICAgICAgZW50cnkuZXZhbHVhdGlvbi5wdXJlU2VxQ291bnQgKyBlbnRyeS5ldmFsdWF0aW9uLmltcHVyZVNlcUNvdW50ID49IDI7XG5cbiAgICAgIC8vIDEuIEdyb3VwZWQgc2VjdGlvbiAodmFsaWQgbWVsZHM6IFB1cmUgU2VxLCBJbXB1cmUgU2VxLCBTZXQpXG4gICAgICBjb25zdCBncm91cGVkU2VjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBncm91cGVkU2VjLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXNlY3Rpb24nO1xuXG4gICAgICBjb25zdCBncm91cGVkSGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBncm91cGVkSGVhZGVyLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXNlY3Rpb24taGVhZGVyIGdyb3VwZWQnO1xuICAgICAgY29uc3QgZ3JvdXBlZFRpdGxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZ3JvdXBlZFRpdGxlLnRleHRDb250ZW50ID0gJ0dyb3VwZWQnO1xuICAgICAgY29uc3QgZ3JvdXBlZE1ldGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBncm91cGVkTWV0YS5jbGFzc05hbWUgPSAnc3VtbWFyeS1zZWN0aW9uLW1ldGEnO1xuICAgICAgY29uc3QgZ3JvdXBlZENhcmRDb3VudCA9IGdyb3VwZWRNZWxkcy5yZWR1Y2UoXG4gICAgICAgIChhY2MsIGcpID0+IGFjYyArIGcuY2FyZHMubGVuZ3RoLFxuICAgICAgICAwXG4gICAgICApO1xuICAgICAgZ3JvdXBlZE1ldGEudGV4dENvbnRlbnQgPVxuICAgICAgICBncm91cGVkTWVsZHMubGVuZ3RoID4gMFxuICAgICAgICAgID8gYCR7Z3JvdXBlZE1lbGRzLmxlbmd0aH0gJHtncm91cGVkTWVsZHMubGVuZ3RoID09PSAxID8gJ21lbGQnIDogJ21lbGRzJ30gXHUyMDIyICR7Z3JvdXBlZENhcmRDb3VudH0gY2FyZHNgXG4gICAgICAgICAgOiAnTm8gdmFsaWQgbWVsZHMnO1xuICAgICAgZ3JvdXBlZEhlYWRlci5hcHBlbmRDaGlsZChncm91cGVkVGl0bGUpO1xuICAgICAgZ3JvdXBlZEhlYWRlci5hcHBlbmRDaGlsZChncm91cGVkTWV0YSk7XG4gICAgICBncm91cGVkU2VjLmFwcGVuZENoaWxkKGdyb3VwZWRIZWFkZXIpO1xuXG4gICAgICBpZiAoZ3JvdXBlZE1lbGRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY29uc3QgbWVsZHNSb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgbWVsZHNSb3cuY2xhc3NOYW1lID0gJ3N1bW1hcnktbWVsZHMtcm93JztcbiAgICAgICAgZm9yIChjb25zdCBnIG9mIGdyb3VwZWRNZWxkcykge1xuICAgICAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICAgIGJveC5jbGFzc05hbWUgPSBgcmVzdWx0LW1lbGQtYm94ICR7Zy50eXBlfWA7XG5cbiAgICAgICAgICBjb25zdCBsYmwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgICBsYmwuY2xhc3NOYW1lID0gJ3Jlc3VsdC1tZWxkLWxhYmVsJztcbiAgICAgICAgICBjb25zdCBsYmxUZXh0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgIGxibFRleHQudGV4dENvbnRlbnQgPSBnLmxhYmVsO1xuICAgICAgICAgIGxibC5hcHBlbmRDaGlsZChsYmxUZXh0KTtcblxuICAgICAgICAgIC8vIENsYXJpZnkgaWYgYSB2YWxpZCBtZWxkIHN0aWxsIGNvdW50ZWQgdG93YXJkIGRlYWR3b29kIGR1ZSB0byBtaXNzaW5nIHB1cmUvMm5kIHNlcXVlbmNlXG4gICAgICAgICAgY29uc3QgbWVsZENvdW50ZWQgPVxuICAgICAgICAgICAgIWVudHJ5LmlzV2lubmVyICYmXG4gICAgICAgICAgICAoKGcudHlwZSA9PT0gJ2ltcHVyZV9zZXEnICYmICFoYXNQdXJlKSB8fFxuICAgICAgICAgICAgICAoZy50eXBlID09PSAnc2V0JyAmJiAoIWhhc1B1cmUgfHwgIWhhc1R3b1NlcSkpKTtcbiAgICAgICAgICBpZiAobWVsZENvdW50ZWQpIHtcbiAgICAgICAgICAgIGNvbnN0IHJhd1B0cyA9IGcuY2FyZHMucmVkdWNlKFxuICAgICAgICAgICAgICAoc3VtLCBjKSA9PiBzdW0gKyBjYXJkUG9pbnRWYWx1ZShjLCB0aGlzLndpbGRSYW5rKSxcbiAgICAgICAgICAgICAgMFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3Jlc3VsdC1tZWxkLWNvdW50ZWQnO1xuICAgICAgICAgICAgYmFkZ2UudGV4dENvbnRlbnQgPSBgKyR7cmF3UHRzfSBwdHNgO1xuICAgICAgICAgICAgbGJsLmFwcGVuZENoaWxkKGJhZGdlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBjb25zdCBjYXJkUm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgICAgY2FyZFJvdy5jbGFzc05hbWUgPSAnbWluaS1jYXJkLXJvdyc7XG4gICAgICAgICAgZm9yIChjb25zdCBjIG9mIGcuY2FyZHMpIHtcbiAgICAgICAgICAgIGNhcmRSb3cuYXBwZW5kQ2hpbGQodGhpcy5jcmVhdGVNaW5pQ2FyZEVsZW1lbnQoYykpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGJveC5hcHBlbmRDaGlsZChsYmwpO1xuICAgICAgICAgIGJveC5hcHBlbmRDaGlsZChjYXJkUm93KTtcbiAgICAgICAgICBtZWxkc1Jvdy5hcHBlbmRDaGlsZChib3gpO1xuICAgICAgICB9XG4gICAgICAgIGdyb3VwZWRTZWMuYXBwZW5kQ2hpbGQobWVsZHNSb3cpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZW1wdHlOb3RlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGVtcHR5Tm90ZS5jbGFzc05hbWUgPSAnc3VtbWFyeS1lbXB0eS1ub3RlJztcbiAgICAgICAgZW1wdHlOb3RlLnRleHRDb250ZW50ID0gJ05vbmUnO1xuICAgICAgICBncm91cGVkU2VjLmFwcGVuZENoaWxkKGVtcHR5Tm90ZSk7XG4gICAgICB9XG5cbiAgICAgIHNlY3Rpb25zLmFwcGVuZENoaWxkKGdyb3VwZWRTZWMpO1xuXG4gICAgICAvLyAyLiBVbmdyb3VwZWQgc2VjdGlvbiAoZGVhZHdvb2QgY2FyZHMpXG4gICAgICBjb25zdCB1bmdyb3VwZWRTZWMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHVuZ3JvdXBlZFNlYy5jbGFzc05hbWUgPSAnc3VtbWFyeS1zZWN0aW9uJztcblxuICAgICAgY29uc3QgdW5ncm91cGVkSGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICB1bmdyb3VwZWRIZWFkZXIuY2xhc3NOYW1lID0gJ3N1bW1hcnktc2VjdGlvbi1oZWFkZXIgdW5ncm91cGVkJztcbiAgICAgIGNvbnN0IHVuZ3JvdXBlZFRpdGxlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdW5ncm91cGVkVGl0bGUudGV4dENvbnRlbnQgPSAnVW5ncm91cGVkJztcbiAgICAgIGNvbnN0IHVuZ3JvdXBlZE1ldGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB1bmdyb3VwZWRNZXRhLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXNlY3Rpb24tbWV0YSc7XG4gICAgICBjb25zdCB1bmdyb3VwZWRQdHMgPSB1bmdyb3VwZWRDYXJkcy5yZWR1Y2UoXG4gICAgICAgIChzdW0sIGMpID0+IHN1bSArIGNhcmRQb2ludFZhbHVlKGMsIHRoaXMud2lsZFJhbmspLFxuICAgICAgICAwXG4gICAgICApO1xuICAgICAgdW5ncm91cGVkTWV0YS50ZXh0Q29udGVudCA9XG4gICAgICAgIHVuZ3JvdXBlZENhcmRzLmxlbmd0aCA+IDBcbiAgICAgICAgICA/IGAke3VuZ3JvdXBlZENhcmRzLmxlbmd0aH0gJHt1bmdyb3VwZWRDYXJkcy5sZW5ndGggPT09IDEgPyAnY2FyZCcgOiAnY2FyZHMnfSBcdTIwMjIgJHt1bmdyb3VwZWRQdHN9IHB0c2BcbiAgICAgICAgICA6ICcwIGNhcmRzIFx1MjAyMiAwIHB0cyc7XG4gICAgICB1bmdyb3VwZWRIZWFkZXIuYXBwZW5kQ2hpbGQodW5ncm91cGVkVGl0bGUpO1xuICAgICAgdW5ncm91cGVkSGVhZGVyLmFwcGVuZENoaWxkKHVuZ3JvdXBlZE1ldGEpO1xuICAgICAgdW5ncm91cGVkU2VjLmFwcGVuZENoaWxkKHVuZ3JvdXBlZEhlYWRlcik7XG5cbiAgICAgIGlmICh1bmdyb3VwZWRDYXJkcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBib3guY2xhc3NOYW1lID0gJ3Jlc3VsdC1tZWxkLWJveCB1bmdyb3VwZWQtYm94JztcbiAgICAgICAgY29uc3QgY2FyZFJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBjYXJkUm93LmNsYXNzTmFtZSA9ICdtaW5pLWNhcmQtcm93JztcbiAgICAgICAgZm9yIChjb25zdCBjIG9mIHVuZ3JvdXBlZENhcmRzKSB7XG4gICAgICAgICAgY2FyZFJvdy5hcHBlbmRDaGlsZCh0aGlzLmNyZWF0ZU1pbmlDYXJkRWxlbWVudChjKSk7XG4gICAgICAgIH1cbiAgICAgICAgYm94LmFwcGVuZENoaWxkKGNhcmRSb3cpO1xuICAgICAgICB1bmdyb3VwZWRTZWMuYXBwZW5kQ2hpbGQoYm94KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGVtcHR5Tm90ZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlbXB0eU5vdGUuY2xhc3NOYW1lID0gJ3N1bW1hcnktZW1wdHktbm90ZSBjbGVhbic7XG4gICAgICAgIGVtcHR5Tm90ZS50ZXh0Q29udGVudCA9ICdOb25lIFx1MjAxNCBBbGwgMjEgY2FyZHMgZ3JvdXBlZCEnO1xuICAgICAgICB1bmdyb3VwZWRTZWMuYXBwZW5kQ2hpbGQoZW1wdHlOb3RlKTtcbiAgICAgIH1cblxuICAgICAgc2VjdGlvbnMuYXBwZW5kQ2hpbGQodW5ncm91cGVkU2VjKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoc2VjdGlvbnMpO1xuICAgICAgdGhpcy5zdW1tYXJ5Qm9keS5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG5cbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVmlld2luZ0V2YWx1YXRpb24oKTogdm9pZCB7XG4gICAgY29uc3Qgdmlld2VyID0gdGhpcy5wbGF5ZXJzW3RoaXMudmlld2luZ1BsYXllckluZGV4XTtcbiAgICBpZiAoIXZpZXdlciB8fCB2aWV3ZXIuaGFuZC5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuY2FjaGVkRXZhbCA9IG51bGw7XG4gICAgICB0aGlzLmNhY2hlZE1lbGRlZElkcyA9IG5ldyBTZXQoKTtcbiAgICAgIHRoaXMuY2FjaGVkQnJlYWtBZnRlckluZGljZXMgPSBuZXcgU2V0KCk7XG4gICAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gT3ZlcmFsbCBoYW5kIGV2YWx1YXRpb24gKGZvciBkZWNsYXJhdGlvbiBjaGVjayAmIHN0YXRzKVxuICAgIGNvbnN0IGdyb3VwZWQgPSBhdXRvR3JvdXBIYW5kKHZpZXdlci5oYW5kLCB0aGlzLndpbGRSYW5rKTtcbiAgICB0aGlzLmNhY2hlZEV2YWwgPSBncm91cGVkLmV2YWx1YXRpb247XG5cbiAgICBjb25zdCBzaXplcyA9IG5vcm1hbGl6ZUdyb3VwU2l6ZXModmlld2VyLmhhbmQubGVuZ3RoLCB2aWV3ZXIuZ3JvdXBTaXplcyk7XG4gICAgdmlld2VyLmdyb3VwU2l6ZXMgPSBzaXplcztcblxuICAgIGlmICh0aGlzLmN1c3RvbU9yZGVyZWRQbGF5ZXJzLmhhcyh2aWV3ZXIuaWQpICYmIHNpemVzLmxlbmd0aCA+IDEpIHtcbiAgICAgIC8vIFJlc3BlY3QgcGxheWVyJ3MgZXhwbGljaXQgZ3JvdXBzIGZvciB2aXN1YWwgc2VwYXJhdGlvbiBhbmQgZ29sZCBtZWxkIGJvcmRlcnNcbiAgICAgIGNvbnN0IGV4cGxpY2l0QnJlYWtzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gICAgICBjb25zdCBtZWxkZWQgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgICAgIGxldCBhY2MgPSAwO1xuICAgICAgZm9yIChsZXQgZyA9IDA7IGcgPCBzaXplcy5sZW5ndGg7IGcrKykge1xuICAgICAgICBjb25zdCBzbGljZSA9IHZpZXdlci5oYW5kLnNsaWNlKGFjYywgYWNjICsgc2l6ZXNbZ10pO1xuICAgICAgICBjb25zdCBjbHMgPSBjbGFzc2lmeUdyb3VwKHNsaWNlLCB0aGlzLndpbGRSYW5rKTtcbiAgICAgICAgaWYgKGNscy50eXBlICE9PSAnaW52YWxpZCcpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IGMgb2Ygc2xpY2UpIG1lbGRlZC5hZGQoYy5pZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2xpY2UubGVuZ3RoID4gNikge1xuICAgICAgICAgIC8vIEhpZ2hsaWdodCBhbnkgY29udGlndW91cyB2YWxpZCBtZWxkcyBpbnNpZGUgYSBsYXJnZSB1bmdyb3VwZWQgcmVtYWluZGVyXG4gICAgICAgICAgY29uc3Qgc3ViID0gZmluZENvbnRpZ3VvdXNNZWxkcyhzbGljZSwgdGhpcy53aWxkUmFuayk7XG4gICAgICAgICAgZm9yIChjb25zdCBpZCBvZiBzdWIubWVsZGVkSWRzKSBtZWxkZWQuYWRkKGlkKTtcbiAgICAgICAgfVxuICAgICAgICBhY2MgKz0gc2l6ZXNbZ107XG4gICAgICAgIGlmIChnIDwgc2l6ZXMubGVuZ3RoIC0gMSAmJiBhY2MgLSAxIDwgdmlld2VyLmhhbmQubGVuZ3RoIC0gMSkge1xuICAgICAgICAgIGV4cGxpY2l0QnJlYWtzLmFkZChhY2MgLSAxKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5jYWNoZWRCcmVha0FmdGVySW5kaWNlcyA9IGV4cGxpY2l0QnJlYWtzO1xuICAgICAgdGhpcy5jYWNoZWRNZWxkZWRJZHMgPSBtZWxkZWQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIERldGVjdCBjb250aWd1b3VzIHZhbGlkIG1lbGRzIGluIHRoZSBwbGF5ZXIncyBjdXJyZW50IGhhbmQgb3JkZXIgZm9yIHN1YnRsZSBncm91cCBnYXBzICsgZ29sZCBib3JkZXJzXG4gICAgICBjb25zdCBjb250aWd1b3VzID0gZmluZENvbnRpZ3VvdXNNZWxkcyh2aWV3ZXIuaGFuZCwgdGhpcy53aWxkUmFuayk7XG4gICAgICB0aGlzLmNhY2hlZEJyZWFrQWZ0ZXJJbmRpY2VzID0gY29udGlndW91cy5icmVha0FmdGVySW5kaWNlcztcblxuICAgICAgY29uc3QgbWVsZGVkID0gbmV3IFNldDxudW1iZXI+KGNvbnRpZ3VvdXMubWVsZGVkSWRzKTtcbiAgICAgIC8vIFdoZW4gaW4gZGVmYXVsdCBzdWl0LXNvcnRlZCBtb2RlLCBhbHNvIGhpZ2hsaWdodCBtZWxkcyB0aGF0IHNwYW4gc3VpdHMgKGUuZy4gU2V0cylcbiAgICAgIGlmICghdGhpcy5jdXN0b21PcmRlcmVkUGxheWVycy5oYXModmlld2VyLmlkKSkge1xuICAgICAgICBmb3IgKGNvbnN0IGcgb2YgZ3JvdXBlZC5ldmFsdWF0aW9uLmdyb3Vwcykge1xuICAgICAgICAgIGlmIChnLnR5cGUgIT09ICdpbnZhbGlkJykge1xuICAgICAgICAgICAgZm9yIChjb25zdCBjIG9mIGcuY2FyZHMpIHtcbiAgICAgICAgICAgICAgbWVsZGVkLmFkZChjLmlkKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuY2FjaGVkTWVsZGVkSWRzID0gbWVsZGVkO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGVwQWkoZHQpO1xuICAgIH1cblxuICAgIHRoaXMudGFibGUuc3RlcChkdCk7XG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB2aWV3ZXIgPSB0aGlzLnBsYXllcnNbdGhpcy52aWV3aW5nUGxheWVySW5kZXhdO1xuICAgIGNvbnN0IGhhc0V4cGxpY2l0R3JvdXBzID1cbiAgICAgICEhdmlld2VyICYmXG4gICAgICB0aGlzLmN1c3RvbU9yZGVyZWRQbGF5ZXJzLmhhcyh2aWV3ZXIuaWQpICYmXG4gICAgICB2aWV3ZXIuZ3JvdXBTaXplcy5sZW5ndGggPiAxO1xuXG4gICAgdGhpcy50YWJsZS5yZW5kZXIoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBsYXllcnM6IHRoaXMucGxheWVycyxcbiAgICAgIHZpZXdpbmdQbGF5ZXJJbmRleDogdGhpcy52aWV3aW5nUGxheWVySW5kZXgsXG4gICAgICBjdXJyZW50UGxheWVySW5kZXg6IHRoaXMuY3VycmVudFBsYXllckluZGV4LFxuICAgICAgdHVyblBoYXNlOiB0aGlzLnR1cm5QaGFzZSxcbiAgICAgIHN0b2NrQ291bnQ6IHRoaXMuc3RvY2subGVuZ3RoLFxuICAgICAgZGlzY2FyZFBpbGU6IHRoaXMuZGlzY2FyZFBpbGUsXG4gICAgICBjdXRKb2tlckNhcmQ6IHRoaXMuY3V0Sm9rZXJDYXJkLFxuICAgICAgd2lsZFJhbms6IHRoaXMud2lsZFJhbmssXG4gICAgICBtZWxkZWRDYXJkSWRzOiB0aGlzLmNhY2hlZE1lbGRlZElkcyxcbiAgICAgIHNlbGVjdGVkQ2FyZElkczogdGhpcy5zZWxlY3RlZENhcmRJZHMsXG4gICAgICBncm91cEJyZWFrQWZ0ZXJJbmRpY2VzOiB0aGlzLmNhY2hlZEJyZWFrQWZ0ZXJJbmRpY2VzLFxuICAgICAgaGFzRXhwbGljaXRHcm91cHMsXG4gICAgICBldmFsdWF0aW9uOiB0aGlzLmNhY2hlZEV2YWwsXG4gICAgfSk7XG5cbiAgICBpZiAoIXRoaXMuaGFuZEFjdGlvbkJhci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmhhbmRBY3Rpb25CYXIuc3R5bGUudG9wID0gYCR7dGhpcy50YWJsZS5nZXRBY3Rpb25CYXJZKCl9cHhgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9vcChub3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMC4wMDEsIChub3cgLSB0aGlzLmxhc3RSYWZUaW1lKSAvIDEwMDApKTtcbiAgICB0aGlzLmxhc3RSYWZUaW1lID0gbm93O1xuICAgIHRoaXMuc3RlcChkdCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCh0KSA9PiB0aGlzLmxvb3AodCkpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgY29uc3Qgdmlld2VyID0gdGhpcy5wbGF5ZXJzW3RoaXMudmlld2luZ1BsYXllckluZGV4XTtcbiAgICBjb25zdCBldmFsRGF0YSA9IHRoaXMuY2FjaGVkRXZhbDtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLnBsYXllcnNbdGhpcy5jdXJyZW50UGxheWVySW5kZXhdO1xuXG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHZpZXdlciA/IHZpZXdlci5jdW11bGF0aXZlU2NvcmUgOiAwLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbmFtZTogdmlld2VyID8gdmlld2VyLm5hbWUgOiAnWW91JyxcbiAgICAgICAgaGFuZENvdW50OiB2aWV3ZXIgPyB2aWV3ZXIuaGFuZC5sZW5ndGggOiAwLFxuICAgICAgICBkZWFkd29vZFBvaW50czogZXZhbERhdGEgPyBldmFsRGF0YS5jYXBwZWRQb2ludHMgOiAwLFxuICAgICAgICBwdXJlU2VxQ291bnQ6IGV2YWxEYXRhID8gZXZhbERhdGEucHVyZVNlcUNvdW50IDogMCxcbiAgICAgICAgY2FuRGVjbGFyZTogZXZhbERhdGEgPyBldmFsRGF0YS5pc1ZhbGlkRGVjbGFyYXRpb24gOiBmYWxzZSxcbiAgICAgICAgc2VsZWN0ZWRDb3VudDogdGhpcy5zZWxlY3RlZENhcmRJZHMuc2l6ZSxcbiAgICAgICAgZ3JvdXBTaXplczogdmlld2VyID8gWy4uLnZpZXdlci5ncm91cFNpemVzXSA6IFtdLFxuICAgICAgfSxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgdHVyblBoYXNlOiB0aGlzLnR1cm5QaGFzZSxcbiAgICAgIGN1cnJlbnRQbGF5ZXJJbmRleDogdGhpcy5jdXJyZW50UGxheWVySW5kZXgsXG4gICAgICBjdXJyZW50UGxheWVyTmFtZTogYWN0aXZlID8gYWN0aXZlLm5hbWUgOiAnJyxcbiAgICAgIHBsYXllckNvdW50OiB0aGlzLnBsYXllckNvdW50LFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgc3RvY2tDb3VudDogdGhpcy5zdG9jay5sZW5ndGgsXG4gICAgICBkaXNjYXJkQ291bnQ6IHRoaXMuZGlzY2FyZFBpbGUubGVuZ3RoLFxuICAgICAgd2lsZFJhbms6IHRoaXMud2lsZFJhbmssXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgbmFtZTogJ1lvdScsXG4gICAgICAgICAgaGFuZENvdW50OiAwLFxuICAgICAgICAgIGRlYWR3b29kUG9pbnRzOiAwLFxuICAgICAgICAgIHB1cmVTZXFDb3VudDogMCxcbiAgICAgICAgICBjYW5EZWNsYXJlOiBmYWxzZSxcbiAgICAgICAgICBzZWxlY3RlZENvdW50OiAwLFxuICAgICAgICAgIGdyb3VwU2l6ZXM6IFtdLFxuICAgICAgICB9LFxuICAgICAgICByb3VuZDogMSxcbiAgICAgICAgdHVyblBoYXNlOiAnZHJhdycsXG4gICAgICAgIGN1cnJlbnRQbGF5ZXJJbmRleDogMCxcbiAgICAgICAgY3VycmVudFBsYXllck5hbWU6ICcnLFxuICAgICAgICBwbGF5ZXJDb3VudDogdGhpcy5wbGF5ZXJDb3VudCxcbiAgICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgICBzdG9ja0NvdW50OiAwLFxuICAgICAgICBkaXNjYXJkQ291bnQ6IDAsXG4gICAgICAgIHdpbGRSYW5rOiAxLFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRNYXRjaDogKHBsYXllckNvdW50PzogMiB8IDMgfCA0LCBtb2RlPzogR2FtZU1vZGUpID0+IHtcbiAgICAgICAgdGhpcy5zdGFydE5ld01hdGNoKFxuICAgICAgICAgIHBsYXllckNvdW50ID8/IHRoaXMucGxheWVyQ291bnQsXG4gICAgICAgICAgbW9kZSA/PyB0aGlzLm1vZGVcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBhdXRvR3JvdXA6ICgpID0+IHtcbiAgICAgICAgdGhpcy5yZWZyZXNoVmlld2luZ0V2YWx1YXRpb24oKTtcbiAgICAgIH0sXG4gICAgICBzb3J0QnlTdWl0OiAoKSA9PiB7XG4gICAgICAgIHRoaXMucmVzZXRWaWV3aW5nSGFuZFRvU3VpdFNvcnQoKTtcbiAgICAgIH0sXG4gICAgICBzb3J0QnlSYW5rOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucmVmcmVzaFZpZXdpbmdFdmFsdWF0aW9uKCk7XG4gICAgICB9LFxuICAgICAgZGVidWdTaG93U3VtbWFyeTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBsYXllcnMubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHRoaXMuZmluaXNoUm91bmRXaXRoV2lubmVyKDApO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cblxuZnVuY3Rpb24gYm9vdCgpOiB2b2lkIHtcbiAgY29uc3Qgc3RhcnQgPSAoKSA9PiBuZXcgR3JhbmRNZWxkc0dhbWUoKTtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihzdGFydCkuY2F0Y2goc3RhcnQpO1xuICB9IGVsc2Uge1xuICAgIHN0YXJ0KCk7XG4gIH1cbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgYm9vdCk7XG59IGVsc2Uge1xuICBib290KCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE1BQU07QUFHWCxpQkFBSyxhQUFhO0FBR2xCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixnQkFBSSxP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Syx5QkFBeUI7QUFBQSxRQUNoQztBQUFBLFFBQ0EsWUFBWSxNQUFNO0FBQ2hCLGVBQUssMkJBQTJCO0FBQUEsUUFDbEM7QUFBQSxRQUNBLFlBQVksTUFBTTtBQUNoQixlQUFLLHlCQUF5QjtBQUFBLFFBQ2hDO0FBQUEsUUFDQSxrQkFBa0IsTUFBTTtBQUN0QixjQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssUUFBUSxTQUFTLEdBQUc7QUFDeEQsaUJBQUssc0JBQXNCLENBQUM7QUFBQSxVQUM5QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTLE9BQWE7QUFDcEIsVUFBTSxRQUFRLE1BQU0sSUFBSSxlQUFlO0FBQ3ZDLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLGVBQVMsTUFBTSxNQUFNLEtBQUssS0FBSyxFQUFFLE1BQU0sS0FBSztBQUFBLElBQzlDLE9BQU87QUFDTCxZQUFNO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLFNBQVMsZUFBZSxXQUFXO0FBQ3JDLGFBQVMsaUJBQWlCLG9CQUFvQixJQUFJO0FBQUEsRUFDcEQsT0FBTztBQUNMLFNBQUs7QUFBQSxFQUNQOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgInNvdW5kIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgInNvdW5kIiwgInByZXZNZWxkZWRDb3VudCJdCn0K
