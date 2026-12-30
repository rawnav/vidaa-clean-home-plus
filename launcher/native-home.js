/* Clean Home in the VIDAA /Launcher route. Uses the host renderer and services. */
(function (root) {
  'use strict';
  var factory = root.AlvidaaFreeMyTV;
  var storageKey = 'cleanHome.native.v1';
  var profiles = ['Home', 'Family', 'Guest'];
  var tabs = ['Home', 'All apps', 'Inputs', 'TV settings', 'Preferences'];
  var routes = ['home', 'apps', 'inputs', '', 'prefs'];
  function id(app) { return String(app.appId); }
  function layout(value, fallback) {
    value = value || {};
    return {
      favorites: Array.isArray(value.favorites) ? value.favorites.map(String) : fallback,
      columns: [4, 5, 6].indexOf(value.columns) >= 0 ? value.columns : 6,
      lite: value.lite === true
    };
  }

  root.AlvidaaFreeMyTV = function (sdk) {
    var K = sdk.key.KEYMAP, doc = root.document;
    if (!doc || !doc.body || typeof doc.body.addEventListener !== 'function' ||
        typeof doc.body.removeEventListener !== 'function' ||
        [K.LEFT, K.RIGHT, K.UP, K.DOWN, K.ENTER].some(function (key) { return key == null; }) ||
        (K.BACK == null && K.RETURN == null)) throw Error('Missing launcher controls');
    var c = factory(sdk), m = c.methods, data = c.data;
    var start = m.start, stop = m.stop, select = m.select, routeFocus = m.routeFocus;
    c.data = function () {
      var d = data.call(this), prefs;
      try {
        prefs = sdk.storage.get(storageKey);
        if (typeof prefs === 'string') prefs = JSON.parse(prefs);
      } catch (_) {}
      prefs = prefs || {};
      d.layouts = [layout(prefs.home, d.favorites), layout(prefs.family || {columns:4}, null), layout(null, null)];
      d.profile = prefs.profile === 1 ? 1 : 0;
      d.favorites = d.layouts[d.profile].favorites;
      d.appIndex = 0;
      d.failedIcons = {};
      return d;
    };
    m.save = function () {
      this.layouts[this.profile].favorites = this.favorites;
      if (this.profile === 2) return;
      try {
        sdk.storage.set(storageKey, {profile:this.profile, home:this.layouts[0], family:this.layouts[1]});
      } catch (_) { this.status = 'Could not save preferences'; }
    };
    m.shelf = function () {
      if (this.favorites === null) return this.apps;
      var lookup = Object.create(null);
      this.apps.forEach(function (app) { lookup[id(app)] = app; });
      return this.favorites.map(function (key) { return lookup[key]; }).filter(Boolean);
    };
    m.list = function () {
      if (this.view === 'inputs') return this.sources;
      if (this.view === 'apps') return this.apps;
      if (this.view === 'prefs') {
        var settings = this.layouts[this.profile];
        return ['Layout   ·   ' + profiles[this.profile], 'Manage favorites',
          'Apps per row   ·   ' + settings.columns, 'Lite mode   ·   ' + (settings.lite ? 'On' : 'Off'),
          'Refresh apps and inputs'];
      }
      return this.shelf();
    };
    m.show = function (view) {
      this.view = view;
      this.zone = 'shelf';
      this.index = view === 'home' ? this.appIndex : 0;
      this.moving = false;
      this.clamp();
    };
    m.routeFocus = function () {
      this.cancelHold();
      this.actionApp = null;
      if (this.moving && this._beforeMove) this.favorites = this._beforeMove;
      this.moving = false;
      routeFocus.call(this);
      if (this.view === 'home') this.show('home');
    };
    m.select = function () {
      var settings = this.layouts[this.profile];
      if (this.zone === 'top' || this.view !== 'prefs') {
        if (this.view === 'home' && this.zone === 'shelf') this.appIndex = this.index;
        return select.call(this);
      }
      if (this.index === 0) {
        this.profile = (this.profile + 1) % profiles.length;
        this.favorites = this.layouts[this.profile].favorites;
        this.appIndex = 0;
      } else if (this.index === 1) return this.show('edit');
      else if (this.index === 2) settings.columns = settings.columns === 6 ? 4 : settings.columns + 1;
      else if (this.index === 3) settings.lite = !settings.lite;
      else return this._platform.refresh();
      this.save();
    };
    m.armSaver = function () {
      var vm = this;
      if (!this._running || !sdk.message.emit) return;
      try {
        sdk.message.emit('n2o://screen-saver/art-start-screensaver', {
          beforeStart:function () { return vm._running && sdk.router.isCurrentPathEqualTo('/Launcher'); }
        });
      } catch (_) {}
    };
    m.start = function () {
      if (this._running) return;
      start.call(this);
      clearInterval(this._clock);
      var vm = this;
      this._minute = function () {
        clearTimeout(vm._tick);
        if (!vm._running || doc.hidden) { vm.cancelHold(); return; }
        vm.now = new Date();
        vm._tick = setTimeout(vm._minute, 60000 - vm.now.getTime() % 60000);
      };
      if (doc.addEventListener) doc.addEventListener('visibilitychange', this._minute);
      this._minute();
      this.armSaver();
    };
    m.stop = function () {
      clearTimeout(this._tick);
      if (this._minute && doc.removeEventListener) doc.removeEventListener('visibilitychange', this._minute);
      stop.call(this);
    };
    m.handleKey = function (code) {
      if (code == null) return false;
      if (code === K.SOURCE || code === K.KEYPAD_INPUT) { this.show('inputs'); return true; }
      if (code === K.BACK || code === K.RETURN) {
        if (this.view === 'home' && this.zone === 'shelf') return false;
        this.show(this.view === 'edit' ? 'prefs' : 'home');
        return true;
      }
      if ([K.ENTER, K.UP, K.DOWN, K.LEFT, K.RIGHT].indexOf(code) < 0) return false;
      this.armSaver();
      if (code === K.ENTER) {
        if (this.zone === 'top' || this.list().length) this.select();
        return true;
      }
      if (this.zone === 'top') {
        if (code === K.DOWN) {
          this.zone = 'shelf';
          this.index = this.view === 'home' ? this.appIndex : 0;
        } else if (code === K.LEFT) this.index--;
        else if (code === K.RIGHT) this.index++;
      } else {
        var count = this.list().length, columns = this.view === 'prefs' ? 1 : this.layouts[this.profile].columns;
        if (this.view === 'home') this.appIndex = this.index;
        if (code === K.UP && this.index < columns) {
          this.zone = 'top';
          this.index = this.view === 'edit' ? 4 : routes.indexOf(this.view);
        } else if (code === K.UP) this.index -= columns;
        else if (code === K.DOWN && (Math.floor(this.index / columns) + 1) * columns < count) this.index += columns;
        else if (code === K.LEFT) this.index--;
        else if (code === K.RIGHT) this.index++;
      }
      this.clamp();
      return true;
    };

    c.render = function (h) {
      var vm = this, scale = this.width / 1920, nodes = [], settings = this.layouts[this.profile];
      function px(n) { return Math.round(n * scale) + 'px'; }
      function rect(x, y, w, height, style) {
        return Object.assign({position:'absolute', left:px(x), top:px(y), width:px(w), height:px(height),
          boxSizing:'border-box', overflow:'hidden', whiteSpace:'nowrap', textOverflow:'ellipsis',
          textAlign:'center', lineHeight:px(height)}, style);
      }
      function box(key, style, children) { return h('div', {key:key, style:style}, children); }
      function button(key, zone, index, label, style, children) {
        var focused = vm.zone === zone && vm.index === index;
        return h('div', {key:key, style:style,
          attrs:{role:'button', 'aria-label':label, tabindex:focused ? '0' : '-1'},
          on:{click:function () {
            if (vm.actionApp || vm.moving) return;
            vm.zone = zone; vm.index = index; vm.select();
          }}}, children || [label]);
      }
      if (!settings.lite && root.CleanHomeSummit) {
        nodes.push(h('img', {key:'wallpaper', attrs:{src:root.CleanHomeSummit, alt:''}, style:rect(0,0,1920,1080)}));
        nodes.push(box('shade', rect(0,0,1920,1080,{backgroundColor:'rgba(5,12,26,.30)'})));
      }
      var clock = ('0' + this.now.getHours()).slice(-2) + ':' + ('0' + this.now.getMinutes()).slice(-2);
      nodes.push(box('time', rect(1620,48,200,68,{textAlign:'right', fontSize:px(33)}), [clock]));
      tabs.forEach(function (tab, i) {
        var focus = vm.zone === 'top' && i === vm.index;
        var active = routes[i] === vm.view || (i === 4 && vm.view === 'edit');
        var label = i === 0 ? profiles[vm.profile] : tab;
        nodes.push(button('tab-' + i, 'top', i, label,
          rect([100,287,480,660,898][i],48,[172,178,165,223,226][i],68,{
            fontSize:px(28), borderRadius:px(36), color:focus ? '#111b31' : '#fff',
            backgroundColor:focus ? '#fafbff' : active ? '#334963' : 'rgba(10,20,38,.60)'
          })));
      });
      var items = this.list(), top = this.zone === 'top', cols = settings.columns;
      var title = {apps:'All apps', inputs:'Inputs', prefs:'Preferences', edit:'Manage favorites'}[this.view];
      if (title) nodes.push(box('title', rect(104,181,1400,80,{textAlign:'left',fontSize:px(55)}), [title]));
      var hint = this.moving ? 'Left or Right to move   ·   OK to save   ·   Back to cancel' :
        this.view === 'edit' ? 'OK adds or removes a favorite' :
        this.view === 'home' ? 'Up for menus   ·   Hold OK to arrange apps' : 'Back to Home';
      if (/^(Action failed|Could not save|Apps:|Inputs:)/.test(this.status)) hint = this.status;
      if (this.view === 'prefs') {
        items.forEach(function (label,i) {
          var focus = !top && vm.index === i;
          nodes.push(button('pref-' + i, 'shelf', i, label, rect(100,300+i*115,850,95,{
            paddingLeft:px(32), textAlign:'left', borderRadius:px(24), fontSize:px(32),
            backgroundColor:focus ? '#fafbff' : '#1c2b44', color:focus ? '#10182c' : '#fff'
          })));
        });
      } else if (!items.length) {
        var message = this.view === 'home' && this.apps.length ? 'Choose favorites in Preferences' :
          this.view === 'inputs' ? 'No inputs available' : 'No apps available';
        nodes.push(box('empty',rect(100,520,1720,90,{fontSize:px(37)}),[message]));
      } else {
        var first = Math.max(0, Math.floor((top ? 0 : this.index) / cols) - 1) * cols;
        var w = (1704 - (cols-1)*32) / cols, height = Math.min(198, Math.round(w*.58));
        var y0 = this.view === 'home' ? (cols === 6 ? 526 : 448) : 332;
        var step = height + 90;
        var ids = this.view === 'edit' ? this.favoriteApps().map(id) : [];
        nodes.push(box('dock',rect(80,y0-28,1760,height+56,{
          backgroundColor:'rgba(216,232,255,.20)', border:'1px solid rgba(255,255,255,.42)', borderRadius:px(52)
        })));
        items.slice(first,first+2*cols).forEach(function (item,i) {
          var index = first + i, focus = !top && vm.index === index, input = vm.view === 'inputs';
          var label = input ? vm.sourceName(item) : item.appName;
          if (vm.view === 'edit' && ids.indexOf(id(item)) >= 0) label = '✓ ' + label;
          var x = 108 + (i%cols)*(w+32), y = y0 + Math.floor(i/cols)*step;
          var zoom = focus && !settings.lite ? 10 : 0;
          var key = (input ? 'source-' + item.sourceId : 'app-' + id(item));
          var icon = input || vm.view === 'edit' ? '' : vm.localIcon(item);
          var children = [label];
          if (icon && !vm.failedIcons[key]) {
            children = [h('img', {attrs:{src:icon,alt:label},
              style:{width:'100%',height:'100%',objectFit:'contain',display:'block'},
              on:{error:function () {
                var errors = Object.assign({},vm.failedIcons);
                errors[key] = true; vm.failedIcons = errors;
              }}})];
          }
          var color = input ? '#273e62' : ['#1c365b','#483557','#24465b','#253551','#345364','#302f51'][index%6];
          nodes.push(button(key,'shelf',index,label,rect(x-zoom,y-zoom,w+2*zoom,height+2*zoom,{
            borderRadius:px(26), fontSize:px(31), backgroundColor:color,
            border:focus ? px(5)+' solid '+(vm.moving ? '#7df2d8' : '#fff') : 'none',
            lineHeight:px(height+2*zoom-(focus ? 10 : 0))
          }),children));
          if (focus || vm.profile === 1) nodes.push(box('name-'+key,rect(x-10,y+height+26,w+20,46,{
            fontSize:px(25),textShadow:'0 2px 5px #030713'
          }),[label]));
        });
        if (items.length > 2*cols) hint = (first+1) + '–' + Math.min(first+2*cols,items.length) + ' of ' + items.length + '     ·     ' + hint;
      }
      nodes.push(box('hint',rect(100,1005,1720,52,{fontSize:px(23),textShadow:'0 2px 5px #000'}),[hint]));
      return h('div',{attrs:{id:'clean-home-native',role:'main'},style:rect(0,0,1920,1080,{
        backgroundColor:'#101a2c',color:'#fff',fontFamily:'sans-serif',fontWeight:'600',
        lineHeight:'normal',textAlign:'left',whiteSpace:'normal'
      })},nodes);
    };
    return c;
  };
})(self);
