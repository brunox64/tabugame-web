
function throwError(message) {
	alert(message);
	throw new Error(message);
};

window.addEventListener('load', e => {

	var Service = OOP.create({
		initialize: function () {
			this.repo = {};
		},
		get: function (srvName) {
			if (this.repo[srvName] == null) throwError('Serviço "' + srvName + '" não existe.');
			return this.repo[srvName];
		},
		add: function (srvName, service) {
			if (this.repo[srvName] != null) throwError('Serviço já existe.');
			this.put(srvName, service);
		},
		put: function (srvName, service) {
			this.repo[srvName] = service;
		}
	});


	var srv = new Service();
	var fps = 30;
	var updateTime = 30;
	var colorPrimary = '#3F51B5';
	var colorSecundary = '';
	var colorAcent = 'white';

	var CtxUtils = new (OOP.create({
		resetShadown: function(ctx){
			ctx.shadowColor = 'white';
			ctx.shadowBlur = 0;
			ctx.shadowOffsetX = 0;
			ctx.shadowOffsetY = 0;
		}
	}));

	var QuestionBuilder = OOP.create({
		initialize: function (oper, tab) {
			
			if (tab < 1 || tab > 10) {
				throw new Error('Tabuada não permitida (tabuadas 1,2,3,4,5,6,7,8,9,10).'); 
			}

			this.oper = oper;
			this.tab = tab;
			this.questions = [];

			switch (oper) {
				case '+':
				case 'x':
					for (var b = 1; b <= 10; b++) {
						this.questions.push(b);
					}
					break;
				case '-':
					for (var b = tab + 1; b <= tab + 10; b++) {
						this.questions.push(b);
					}
					break;
				case '/':
					for (var b = tab; b <= tab * 10; b += tab) {
						this.questions.push(b);
					}
					break;
				default:
					throw new Error('Operação não permitida (operações + - * /).');
			}
		},
		get: function (i) {
			return this.questions[i];
		},
		getOper: function(){
			return this.oper;
		},
		getTab: function(){
			return this.tab;
		},
		length: function () {
			return this.questions.length;
		}
	});
	
	var MouseUtils = OOP.create({
		entre: function (x,y,w,h,mx,my) {
			return mx > x
				&& mx < x+w
				&& my > y
				&& my < y+h;
		}
	});
	
	var EventDispatcher = OOP.create({
		
		initialize: function(){
			this.events = [];
			this.handlers = 0;
		},

		on: function(eventName, callback){
			if (eventName == null) throw new Error('eventName é obrigatório!.');
			if (callback == null) throw new Error('callback é obrigatório!.');

			var event = {
				eventName: eventName,
				callback: callback,
				handler: ++this.handlers
			};

			this.events.push(event);

			return event.handler;
		},

		off: function (handler) {
			if (handler == null) throw new Error('handler é obrigatório!.');

			for (var i = 0; i < this.events.length; i++) {
				if (this.events[i].handler === handler) {
					this.events.splice(i, 1);
					i--;
				}
			}
		},

		emit: function (eventName, arg) {
			if (eventName == null) throw new Error('eventName é obrigatório!.');

			this.events.filter(ev => ev.eventName === eventName).forEach(ev => ev.callback(arg));
		}
	});

	var AnimatorNumber = OOP.create(EventDispatcher,{
		initialize: function (obj,prop){
			this.$super.initialize();
			this.obj = obj;
			this.prop = prop;
			this.reset();
		},
		reset: function (){
			this.add = 0;
			this.alt = 0;
			this.vel = updateTime/30;
			this.aceler = updateTime/60;
			this.animando = false;
		},
		sum: function (add) {
			this.add += add.abs();
			this.alt += add;
		},
		update: function () {
			if (this.add > 0) {
				if (!this.animando) {
					this.animando = true;
					this.emit('beforeAnimation');
				}
				if (this.vel > this.add) {
					this.obj[this.prop] += this.alt;
					this.alt -= this.alt;
					this.add -= this.add;
				} else {
					this.obj[this.prop] += this.alt < 0 ? -this.vel : this.vel;
					this.alt -= this.alt < 0 ? -this.vel : this.vel;
					this.add -= this.vel;
				}
				this.vel += (this.aceler+1)*2-1;
				if (this.add <= 0) {
					this.reset();
					this.emit('afterAnimation');
				}
			}
		},
		stop: function(){
			this.reset();
			this.emit('afterAnimation');
		}
	});

	var Block = OOP.create(EventDispatcher,{
		initialize: function (con) {
			this.$super.initialize();
			this.con = con;
			this.visivel = true;
			this.selected = false;
			this.errando = 0;
			this.borderSize = 2;
			this.borderColor = 'black';
			this.color = 'red';
		},
		setX: function (x) {
			this.x = x;
		},
		getX: function () {
			return this.x;
		},
		setY: function (y) {
			this.y = y;
		},
		getY: function () {
			return this.y;
		},
		setW: function (w) {
			this.w = w;
		},
		getW: function () {
			return this.w;
		},
		setH: function (h) {
			this.h = h;
		},
		getH: function () {
			return this.h;
		},
		setM: function(m) {
			this.m = m;
		},
		getM: function() {
			return this.m;
		},
		setColor: function(color) {
			this.color = color;
		},
		isVisivel: function () {
			return this.visivel;
		},
		isSelected: function () {
			return this.selected;
		},
		setNum: function(con) {
			this.con = con;
		},
		getNum: function () {
			return this.con;
		},
		update: function () {
			if (this.errando > 0) {
				this.errando -= updateTime;
				if (this.errando <= 0) {
					this.errando = 0;
				}
			}
		},
		draw: function () {
			if (this.visivel) {
				var ctx = srv.get('ctx');
				// padding branco
				ctx.lineWidth = this.borderSize;
				ctx.strokeStyle = this.borderColor;
				ctx.strokeRect(this.x+this.borderSize/2,this.y+this.borderSize/2,this.w-this.borderSize,this.h-this.borderSize);

				// interior azul.
				var gradient = ctx.createLinearGradient(this.x, this.y, this.x+this.w, this.y+this.h);
				switch (this.color) {
					case 'red':
						gradient.addColorStop(0, '#f25050');
						gradient.addColorStop(0.5, '#cc2358');
						gradient.addColorStop(1, '#b50b41');
						break;
					case 'green':
						gradient.addColorStop(0, '#49e38c');
						gradient.addColorStop(0.5, '#24b563');
						gradient.addColorStop(1, '#08873f');
						break;
					case 'blue':
						gradient.addColorStop(0, '#3b85ed');
						gradient.addColorStop(0.5, '#1c2ed4');
						gradient.addColorStop(1, '#081abf');
						break;
					case 'pink':
						gradient.addColorStop(0, '#fc4efc');
						gradient.addColorStop(0.5, '#d620d6');
						gradient.addColorStop(1, '#bd02bd');
						break;
					case 'yellow':
						gradient.addColorStop(0, '#fff459');
						gradient.addColorStop(0.5, '#d1c624');
						gradient.addColorStop(1, '#bdb004');
						break;
					case 'magenta':
						gradient.addColorStop(0, '#bc57f7');
						gradient.addColorStop(0.5, '#8a1fd1');
						gradient.addColorStop(1, '#6f09b3');
						break;
				}
				ctx.fillStyle = gradient;
				ctx.fillRect(this.x+this.borderSize,this.y+this.borderSize,this.w-this.borderSize*2,this.h-this.borderSize*2);

				// ctx.font="italic 20px Verdana";
				// ctx.textAlign = 'center';
				// ctx.fillStyle = 'white';
				// ctx.fillText(this.con.toString(),this.x+this.w/2,this.y+this.h/2+7.5);
			}
		},
		errou: function (){
			this.errando = 1000/updateTime;
		},
		select: function () {
			this.selected = true;
			this.borderColor = 'green';
		},
		unSelect: function () {
			this.selected = false;
			this.borderColor = 'white';
		},
		show: function () {
			this.visivel = true; // colocar timer para animar o estado.
		},
		hide: function () {
			this.visivel = false;
		},
		acima: function () {
			this.y = this.y-this.h-this.m*2;
		},
		abaixo: function () {
			this.y = this.y+this.h+this.m*2;
		},
		direita: function () {
			this.x = this.x+this.w+this.m*2;
		},
		esquerda: function () {
			this.x = this.x-this.w-this.m*2;
		}
	});

	var TableModel = OOP.create(EventDispatcher,{
		initialize: function(x,y,w,h) {
			this.$super.initialize();
			this.resize(x,y,w,h);
		},
		resize: function (x,y,w,h){
			console.log('table resize');

			this.modes = [ 
				[[0,0],[0,1],[0,2]], 
				[[0,0],[1,0],[2,0]],

				[[0,1],[1,0],[2,0]],
				[[0,0],[1,1],[2,0]],
				[[0,0],[1,0],[2,1]],

				[[0,2],[1,1],[2,1]],
				[[0,1],[1,2],[2,1]],
				[[0,1],[1,1],[2,2]],

				[[0,0],[1,1],[2,1]],
				[[0,1],[1,0],[2,1]],
				[[0,1],[1,1],[2,0]],

				[[0,1],[0,0],[1,0]], 
				[[1,0],[2,0],[2,1]],
				[[2,1],[2,2],[1,2]],
				[[1,2],[0,2],[0,1]] 
			];

			this.blocks = [];
			
			this.x = x;
			this.y = y;
			this.w = w;
			this.h = h;

			this.qtdX = Math.trunc(this.w/25);
			this.qtdY = Math.trunc(this.h/25);
			
			this.bm = 0;
			this.bx = x+this.bm;
			this.by = y+this.bm;
			this.bw = (w-this.bm*2)/this.qtdX;
			this.bh = (h-this.bm*2)/this.qtdY;
			this.bw = this.bw-this.bm*2;
			this.bh = this.bh-this.bm*2;

			this.lastMove = 0;
			this.lastGroup = [];

			this.finish = false;
			this.frozen = false;
		},
		getNextMode: function() {
			return this.modes[ (Math.random() * (this.modes.length - 1)).round(0) ]
		},
		remItem: function (item) {
			var index = this.blocks.indexOf(item);
			if (index > -1) {
				this.blocks.splice(index, 1);
			}

			index = this.lastGroup.indexOf(item);
			if (index > -1) {
				this.lastGroup.splice(index, 1);
			}
		},
		norm: function () {
			this.qb = srv.get('questionBuilder');
			this.mu = srv.get('mouseUtils');

			var blocks = this.blocks;
			var lastGroup = this.lastGroup;
			var m = this.bm;
			var x = this.bx;
			var y = this.by;
			var w = this.bw;
			var h = this.bh;
			var qb = this.qb;
		
			var mode = this.getNextMode();
			var groupSize = mode.length;
			var color = ['red','green','blue','magenta','yellow','pink'][Math.round(Math.random()*5)];

			var block;
			for (var i = 0; i < groupSize; i++) {
				block = new Block(0);

				block.setW(w);
				block.setH(h);
				block.setM(m);
				block.setColor(color);

				block.setX(((w + m * 2) * mode[i][0]) + x);
				block.setY(((h + m * 2) * mode[i][1]) + y);

				lastGroup.push(block);
				blocks.push(block);
			}

			var col = ((w + m * 2) * (Math.random() * (this.qtdX - groupSize)).round(0));

			lastGroup.forEach(b => b.setX(b.getX() + col));


			var oper = qb.getOper();
			var a = qb.getTab();
			var b = qb.get(((Math.random()*(qb.length()-1)).round(0)));
			var c;

			switch (oper) {
				case '+':
					c = a + b;
					break;
				case '-':
					a = b;
					b = qb.getTab();
					c = a - b;
					break;
				case 'x':
					c = a * b;
					break;
				case '/':
					a = b;
					b = qb.getTab();
					c = a / b;
					break;
				default:
					a = 1;
					b = 1;
					c = 1;
					break;
			}

			this.a = a;
			this.b = b;
			this.c = c;

			this.emit('result', c);
			this.emit('expression', (a + ' ' + oper + ' ' + b + ' = ?'));
		},
		click: function(e){
		},
		check: function(option) {
			option.setValid(this.lastGroup.length === 3 && this.c === option.getValue());
		},
		select: function(c) {
			if (this.lastGroup.length === 3) {
				if (this.c === c) {
					this.frozen = true;
					this.frozenTime = 30000/updateTime;

					this.emit('expression', (this.a + ' ' + this.qb.getOper() + ' ' + this.b + ' = ' + this.c));
				}
			}
		},
		update: function(){
			this.blocks.forEach(b => b.update());

			if (this.finish) {
				return;
			}

			if (this.frozen) {
				if (this.frozenTime <= 0) {
					this.frozenTime = 0;
					this.frozen = false;

					this.lastGroup.slice().forEach(b => this.remItem(b));
					this.norm();
				} else {
					this.frozenTime -= updateTime;
				}
				return;
			}

			if (this.lastMove <= 0) {
				this.lastMove = 10000/updateTime;

				if (this.lastGroup.length > 0) {
					var blocks = this.blocks.filter(a => !this.lastGroup.includes(a));

					if (this.lastGroup.some(a => a.getY()+a.getH()+a.getM()*2+1 >= this.y + this.h) 
						|| this.lastGroup.some(a => blocks.some(b => a.getY()+a.getH()+a.getM()*2+1 >= b.getY()
							&& a.getY()+a.getH()-a.getM()*2-1 <= b.getY()+b.getH() 
							&& a.getX()+a.getM()+1 >= b.getX() 
							&& a.getX()+a.getW()-a.getM()-1 <= b.getX()+b.getW()) )
						|| this.lastGroup.some(a => blocks.some(b => a.getY()+1 >= b.getY()
							&& a.getY()+a.getH()-1 <= b.getY()+b.getH() 
							&& a.getX()+a.getM()+1 >= b.getX() 
							&& a.getX()+a.getW()-a.getM()-1 <= b.getX()+b.getW()) )) {
						
						this.lastGroup = [];

						if (this.blocks.some(b => b.getY() <= this.by)) {
							this.finish = true;
						} else {
							this.norm();
						}
					} else {
						this.lastGroup.forEach(b => b.abaixo());
					}
				}
			} else {
				this.lastMove -= updateTime;
			}
		},
		draw: function(){
			this.blocks.forEach(b => b.draw());

			// var ctx = srv.get('ctx');
			// ctx.lineWidth = 1;
			// ctx.strokeStyle = 'red';
			// ctx.strokeRect(this.x, this.y, this.w, this.h);
		}
	});

	var MenuTable = OOP.create(EventDispatcher,{
		initialize: function(x,y,w,h){
			this.$super.initialize();
			this.icVoltar = document.createElement('img');
			this.icVoltar.src = 'material/ic_arrow_back_white_24dp.png';
			this.expression = '';
			this.defDims(x,y,w,h);
		},
		defDims: function(x,y,w,h){
			this.x = x;
			this.y = y;
			this.w = w;
			this.h = h;
			this.p = 7;

			this.icVoltar.width = 24;
			this.icVoltar.height = 24;
			this.icVoltar.left = this.x+this.p*2;
			this.icVoltar.top = this.y+this.p+this.icVoltar.height/2/2;
		},
		resize: function(x,y,w,h){
			this.defDims(x,y,w,h);
		},
		setExpression: function(expression) {
			this.expression = expression;
		},
		update: function(){},
		draw: function(){
			var ctx = srv.get('ctx');
			
			ctx.shadowColor = 'black';
			ctx.shadowBlur = 10;
			ctx.fillStyle = colorPrimary;
			ctx.fillRect(this.x,this.y,this.w,this.h);
			CtxUtils.resetShadown(ctx);
			
			ctx.drawImage(this.icVoltar,this.icVoltar.left,this.icVoltar.top);

			var label = this.expression;

			ctx.font = '25px Arial';
			ctx.textAlign = 'center';
			ctx.fillStyle = 'white';
			ctx.fillText(label,this.x+this.w/2,this.y+this.h/2+this.h/6);
		},
		click: function(e){
			var mu = srv.get('mouseUtils');
			if (mu.entre(this.icVoltar.left,
					this.icVoltar.top,
					this.icVoltar.width,
					this.icVoltar.height,
					e.offsetX,
					e.offsetY)) {
				this.emit('openHome');
			}
		}
	});

	var FooterOption = OOP.create(EventDispatcher,{
		initialize: function(x,y,w,h,p){
			this.$super.initialize();
			this.defDims(x,y,w,h,p);
		},
		defDims: function(x,y,w,h,p){
			this.x = x;
			this.y = y;
			this.w = w;
			this.h = h;
			this.p = p;
		},
		setValue: function(value) {
			this.value = value;
		},
		getValue: function() {
			return this.value;
		},
		resize: function(x,y,w,h,p){
			this.defDims(x,y,w,h,p);
		},
		setValid: function(valid) {
			this.valid = valid;
		},
		click: function(e){
			var mu = srv.get('mouseUtils');
			if (mu.entre(this.x, this.y, this.w, this.h, e.offsetX, e.offsetY)) {
				this.pressed = true;
				this.pressedTime = 5000/updateTime;
				this.valid = true;
				this.emit('check', this);
			}
		},
		update: function(){
			if (this.pressed) {
				if (this.pressedTime <= 0) {
					this.pressedTime = 0;
					this.pressed = false;
					this.emit('select', this.value);
				} else {
					this.pressedTime -= updateTime;
				}
			}
		},
		draw: function(){
			var ctx = srv.get('ctx');

			ctx.lineWidth = 2;
			ctx.strokeStyle = 'white';
			ctx.strokeRect(this.x+1,this.y+1,this.w-2,this.h-2);

			var gradient = ctx.createLinearGradient(this.x, this.y, this.x+this.w, this.y+this.h);
			if (this.pressed) {
				if (this.valid) {
					gradient.addColorStop(0, '#49e38c');
					gradient.addColorStop(0.5, '#24b563');
					gradient.addColorStop(1, '#08873f');
				} else {
					gradient.addColorStop(0, '#f25050');
					gradient.addColorStop(0.5, '#cc2358');
					gradient.addColorStop(1, '#b50b41');
				}
			} else {
				gradient.addColorStop(0, '#3b85ed');
				gradient.addColorStop(0.5, '#1c2ed4');
				gradient.addColorStop(1, '#081abf');
			}
			ctx.fillStyle = gradient;
			ctx.fillRect(this.x+2, this.y+2, this.w-4, this.h-4);
			
			ctx.font = '25px Arial';
			ctx.textAlign = 'center';
			ctx.fillStyle = 'white';
			ctx.fillText(this.value, this.x+this.w/2, this.y+this.h/2+this.h/6);
		}
	});

	var FooterTable = OOP.create(EventDispatcher,{
		initialize: function(x,y,w,h){
			this.$super.initialize();
			this.defDims(x,y,w,h);
			this.options = [];
		},
		defDims: function(x,y,w,h){
			this.x = x;
			this.y = y;
			this.w = w;
			this.h = h;
		},
		resize: function(x,y,w,h){
			this.defDims(x,y,w,h);
		},
		setOptions: function(options) {
			this.options = options;
		},
		update: function(){
			this.options.forEach(o => o.update(e));	
		},
		draw: function(){
			var ctx = srv.get('ctx');
			
			ctx.shadowColor = 'black';
			ctx.shadowBlur = 10;
			ctx.fillStyle = colorPrimary;
			ctx.fillRect(this.x,this.y,this.w,this.h);
			CtxUtils.resetShadown(ctx);

			this.options.forEach(o => o.draw(e));
		},
		click: function(e){
			this.options.forEach(o => o.click(e));
		}
	});

	var Table = OOP.create(EventDispatcher,{
		initialize: function (x,y,w,h) {
			this.$super.initialize();
			this.defDims(x,y,w,h);

			this.menu = new MenuTable(this.ox,this.oy,this.ow,this.mh);
			this.menu.on('openHome', e => this.emit('openHome'));
			
			this.footer = new FooterTable(this.ox,this.fy,this.ow,this.fh);

			this.table = new TableModel(this.x,this.y,this.w,this.h);

			this.table.on('expression', e => this.menu.setExpression(e));

			this.table.on('result', e => {
				var a = (Math.random() * 100).round(0);
				var b = (Math.random() * 100).round(0);
				var c = e;

				var ow = (this.ow - this.p * 4) / 3;
				var oh = this.fh - this.p * 2;
				var ox = this.ox + this.p;
				var oy = this.fy + this.p;

				var options = [];
				for (var i = 0; i < 3; i++, ox += ow + this.p) {
					options.push(new FooterOption(ox,oy,ow,oh,this.p));
				}

				options[0].setValue(a);
				options[1].setValue(b);
				options[2].setValue(c);

				for (var i = 0, j = 0; i < 3; i++) {
					j = (Math.random() * 2).round(0);

					var ta = options[i].getValue();
					var tb = options[j].getValue();

					options[i].setValue(tb);
					options[j].setValue(ta);
				}

				options.forEach(o => o.on('check', e => this.table.check(e)));
				options.forEach(o => o.on('select', e => this.table.select(e)));

				this.footer.setOptions(options);
			});
		},
		defDims: function(x,y,w,h){
			this.ox = x;
			this.oy = y;
			this.ow = w;
			this.oh = h;

			var p = 5;
			var pw = p;
			var py = p*11;//55
			
			this.p = p;
			this.x = x+pw;
			this.y = y+py;
			this.w = w-pw*2;
			this.h = h-py*2;

			this.mh = py;
			this.fy = y+h-py;
			this.fh = py;
		},
		resize: function (x,y,w,h) {
			this.defDims(x,y,w,h);
			this.menu.resize(this.ox,this.oy,this.ow,this.mh);
			this.table.resize(this.x,this.y,this.w,this.h);
			this.footer.resize(this.ox,this.fy,this.ow,this.fh);
			this.table.norm();
		},
		update: function () {
			this.menu.update();
			this.table.update();
			this.footer.update();
		},
		draw: function () {
			this.menu.draw();
			this.table.draw();
			this.footer.draw();
		},
		click: function (e) {
			this.menu.click(e);
			this.table.click(e);
			this.footer.click(e);
		},
		touch: function(e){}
	});

	var View = OOP.create(EventDispatcher,{
		initialize: function(parent,x,y,w,h){
			this.$super.initialize();
			this.parent = parent;
			this.resize(x,y,w,h);
		},
		setParent: function(view){
			this.parent = view;
		},
		getParent: function(){
			return this.parent;
		},
		emit: function(eventName,arg){
			this.$super.emit(eventName,arg);
			if (this.getParent() != null) this.getParent().emit(eventName,arg);
		},
		resize: function(x,y,w,h){
			this.x = x;
			this.y = y;
			this.w = w;
			this.h = h;
		},
		setX:function(x){
			this.x = x;
		},
		getX:function(){
			return this.x;
		},
		setY:function(y){
			this.y = y;
		},
		getY:function(){
			return this.y;
		},
		setW: function(w){
			this.w = w;
		},
		getW: function(){
			return this.w;
		},
		setH: function(h){
			this.h = h;
		},
		getH: function(){
			return this.h;
		},
		update: function(){},
		draw: function(){},
		click: function(e){},
		touch: function(e){}
	});

	var ScrollView = OOP.create(View,{
		initialize: function(x,y,w,h){
			this.$super.initialize(null,x,y,w,h);
			this.isVScroll = false;
			this.isHScroll = false;
			this.scV = 0;
		},
		setView: function(view){
			this.view = view;
			this.resize(this.getX(),this.getY(),this.getW(),this.getH());
		},
		resize:function(x,y,w,h){
			this.$super.resize(x,y,w,h);
			this.view.resize(x,this.limitViewY(this.view.getY()),w,h);

			if (this.view.getH() > this.getH()) this.isVScroll = true;
			if (this.view.getW() > this.getW()) this.isHScroll = true;

			this.btnW = 5;
			this.btnX = this.getX()+this.getW()-this.btnW;
			this.btnY = 0;
			this.btnD = this.view.getH()-this.getH();
			this.btnH = this.getH()-this.btnD < 20 ? 20 : this.getH()-this.btnD;
			this.btnB = this.getH()-this.btnH;

			this.positioneBtn();
		},
		limitViewY: function(y){
			var relativeY = y-this.getY();
			y = relativeY;
			if (y < -this.btnD) y = -this.btnD;
			y = y + this.getY();
			if (y > this.getY()) y = this.getY();
			return y;
		},
		resetEmbalo: function (){
			this.scV = 0;
			this.scD = 0.2;// 10% de desaceleração.
		},
		positioneBtn: function(){
			var relativeY = this.view.getY()-this.getY();
			var y = relativeY;
			y = -y;
			y = y/this.btnD*this.btnB;
			y = y < relativeY ? relativeY : y; // validando mínimo.
			var limit = y+this.getH()-this.btnH;
			y = y > limit ? limit : y; // validando máximo.
			this.btnY = y+this.getY();
			this.btnTimer = updateTime*2;
		},
		update:function(){
			this.view.update();
			if (this.btnTimer > 0) {
				this.btnTimer -= 1;
				if (this.btnTimer < 0) this.btnTimer = 0;
			}
			if (this.scV.abs() > 3) {
				var y = this.view.getY()+this.scV;
				y = this.limitViewY(y);
				this.view.resize(this.view.getX(),y,this.view.getW(),this.view.getH());
				this.scV -= this.scV * this.scD;
				this.positioneBtn();
			}
			if (this.scV.abs() <= 3) {
				this.resetEmbalo();
			}
		},
		draw:function(){
			this.view.draw();
			var ctx = srv.get('ctx');
			if (this.btnTimer > 0) {
				ctx.globalAlpha = 0.35;
				ctx.fillStyle = colorPrimary;
				ctx.fillRect(this.btnX,this.btnY,this.btnW,this.btnH);
				ctx.globalAlpha = 1.0;
			}
		},
		click:function(e){
			this.view.click(e);
		},
		touch:function(e){
			if (this.isVScroll) {
				if (e.type == 'touchstart') {
					this.resetEmbalo();
					this.clientY = e.changedTouches.item(0).clientY;
					this.gesto = {
						pYIni: this.clientY,
						tIni: new Date().getTime()
					};
				} else if (e.type == 'touchmove') {
					// Impedir scroll fora da área utilizar MouseUtils.entre(x,y,w,h).
					var clientY = e.changedTouches.item(0).clientY;
					var dif = clientY-this.clientY;
					this.clientY = clientY;

					var y = this.view.getY()+dif;
					y = this.limitViewY(y);
					this.view.resize(this.view.getX(),y,this.view.getW(),this.view.getH());

					this.positioneBtn();
				} else if (e.type == 'touchend') {
					var pYIni = this.gesto.pYini;
					var pYFin = e.changedTouches.item(0).clientY;
					var p = pYFin-this.gesto.pYIni;
					var tIni = this.gesto.tIni;
					var tFin = new Date().getTime();
					var t = tFin-tIni;
					var v = p/t*updateTime; // velocidade.
					// limitar gestos pequenos ao efeito.
					if (v.abs()/updateTime*1000 < 480 || p.abs() < 30) v = 0;
					this.scV = v;
				}
			}
		}
	});

	var Button = OOP.create(View,{
		initialize: function(parent,label){
			this.$super.initialize(parent,0,0,0,0);
			this.label = label;
		},
		getLabel: function(){
			return this.label;
		},
		draw: function(){
			var ctx = srv.get('ctx');

			var btn = this;
			
			ctx.fillStyle = colorPrimary;
			ctx.shadowColor = '#59595C';
			ctx.shadowBlur = 2;
			ctx.shadowOffsetX = 0;
			ctx.shadowOffsetY = 2;
			ctx.fillRect(btn.getX(),btn.getY(),btn.getW(),btn.getH());
			CtxUtils.resetShadown(ctx);
			
			ctx.fillStyle = 'white';
			ctx.textAlign = 'center';
			ctx.font = '20px Arial';
			ctx.fillText(btn.label,btn.getX()+btn.getW()/2,btn.getY()+btn.getH()/2+btn.getH()/6);
		},
		click: function(e){
			var mu = srv.get('mouseUtils');
			var btn = this;
			if (mu.entre(btn.getX(),
				btn.getY(),
				btn.getW(),
				btn.getH(),
				e.offsetX,
				e.offsetY)) {
				btn.emit('click',this);
			}
		}
	});

	var ButtonTab = OOP.create(Button,{
		initialize: function(parent,label){
			this.$super.initialize(parent,label);
		},
		draw: function(){
			var ctx = srv.get('ctx');

			var btn = this;
			
			ctx.fillStyle = colorPrimary;
			ctx.strokeStyle = colorPrimary;

			//ctx.shadowColor = '#59595C';
			//ctx.shadowBlur = 2;
			//ctx.shadowOffsetX = 0;
			//ctx.shadowOffsetY = 2;
			
			ctx.beginPath();
			ctx.lineWidth = 10;
			ctx.arc(this.getX()+this.getW()/2, this.getY()+this.getH()/2, this.getW()/2, 0, 2 * Math.PI);
			ctx.fill();
			ctx.closePath();

			ctx.fillStyle = 'white';
			ctx.textAlign = 'center';
			ctx.font = 'bold 50px Arial';
			ctx.fillText(btn.getLabel(),this.getX()+this.getW()/2,(this.getY()+this.getH()/2)+50*0.3);
			
			CtxUtils.resetShadown(ctx);
		},
	});

	var Home = OOP.create(View,{
		initialize: function(parent,x,y,w,h){
			//h = h+20;// simular caso em que ele define sua propria altura.
			this.$super.initialize(parent,x,y,w,h);
			var self = this;

			this.tabs = [];
			for (var i = 2; i <= 9; i++) {
				this.tabs.push(new ButtonTab(this,i+'+'));
				this.tabs.push(new ButtonTab(this,i+'-'));
				this.tabs.push(new ButtonTab(this,i+'x'));
				this.tabs.push(new ButtonTab(this,i+'/'));
			}

			this.tabs.for(function(btn) {
				btn.on('click',
					function() {
						self.emit('openTable',btn);
					});
			}, this);

			this.defDims(x,y,w,h);
		},
		defDims: function(x,y,w,h){
			var btnW = 100;
			var btnH = 100;
			var btnXL = (w+x)*0.10;
			var btnXR = (w+x)*0.90-btnW;
			var paddingTop = 40;
			var paddingBottom = 40;
			
			this.$super.resize(x,y,w,h=paddingTop+btnW*this.tabs.length+paddingBottom);//h=y+paddingTop+btnVGap*9+btnW*9);

			this.tabs.for(function(btn,i) {
				var x = i % 2 == 0 ? btnXL : btnXR;
				btn.resize(x,y+paddingTop+i*btnW,btnW,btnH);
			}, this);
		},
		resize: function(x,y,w,h){
			this.defDims(x,y,w,h=this.getH());
		},
		update: function(){},
		draw: function(){
			var ctx = srv.get('ctx');
			ctx.fillStyle = 'white';
			ctx.fillRect(this.getX(),this.getY(),this.getW(),this.getH());

			var drawPathLR = function(btn1,btn2){
				ctx.beginPath();
				ctx.lineWidth = 10;
				ctx.strokeStyle = colorPrimary;
				ctx.moveTo(btn1.getX()+btn1.getW()/2,btn1.getY()+btn1.getH()/2);
				ctx.lineTo(btn2.getX()+btn2.getW()/2,btn2.getY()+btn2.getH()/2);
				ctx.stroke();
				ctx.closePath();
			};

			var drawPathRL = function(btn1,btn2){
				ctx.beginPath();
				ctx.lineWidth = 10;
				ctx.strokeStyle = colorPrimary;
				ctx.moveTo(btn1.getX()+btn1.getW()/2,btn1.getY()+btn1.getH()/2);
				ctx.lineTo(btn2.getX()+btn2.getW()/2,btn2.getY()+btn2.getH()/2);
				ctx.stroke();
				ctx.closePath();
			};

			for (var i = 0; i < this.tabs.length - 1; i++) {
				var btn1 = this.tabs[i];
				var btn2 = this.tabs[i+1];
				if (i % 2 == 0) {
					drawPathLR(btn1,btn2);
				} else {
					drawPathRL(btn1,btn2);
				}
			}

			this.tabs.for(function(btn) {
				btn.draw();
			}, this);
		},
		click: function(e){
			this.tabs.for(function(btn) {
				btn.click(e);
			}, this);
		}
	});

	var Game = OOP.create({
		initialize: function (w,h) {
			this.defDims(w,h);

			var self = this;

			var scView = new ScrollView(this.x,this.y+50,this.w,this.h-50);
			var scResize = scView.resize;

			scView.resize = function (x,y,w,h) {
				scResize.call(scView, x, y+50, w, h-50);
			};

			scView.setView(new Home(scView,this.x,this.y,this.w,this.h));

			this.home = scView;
			this.home.on('openTable',
				function(btn){
					srv.put('questionBuilder', new QuestionBuilder(btn.getLabel().substr(1,1),parseInt(btn.getLabel().substr(0,1))));
					
					self.view = self.table;
					self.resize(self.w,self.h);
				});

			this.table = new Table(this.x,this.y,this.w,this.h);
			this.table.on('openHome',
				function(){
					self.view = self.home;
					self.resize(self.w,self.h);
				});
			
			this.view = this.home;
			this.resize(self.w,self.h);
		},
		defDims: function (w,h) {
			this.x = 0;
			this.y = 0;
			this.w = w;
			this.h = h;
		},
		resize: function (w,h){
			this.defDims(w,h);
			this.view.resize(this.x,this.y,this.w,this.h);
		},
		start: function () {
			var that = this;
			
			var upd = function () {
				that.update();
				that.updateHnd = setTimeout(upd,updateTime);
			};
			this.updateHnd = setTimeout(upd,updateTime);

			var drw = function () {
				that.draw();
				that.drawHnd = setTimeout(drw,fps);
			};
			this.drawHnd = setTimeout(drw,fps);
		},
		pause: function () {},
		stop: function () {
			clearTimeout(this.updateHnd);
			clearTimeout(this.drawHnd);
		},
		update: function () {
			this.view.update();
		},
		draw: function () {
			var ctx = srv.get('ctx');
			ctx.clearRect(this.x, this.y, this.w, this.h);
			ctx.fillStyle = 'white';
			ctx.fillRect(this.x,this.y,this.w,this.h);

			this.view.draw();

			if (this.view == this.home) {
				ctx.shadowColor = '#59595C7F';
				ctx.shadowBlur = 2;
				ctx.shadowOffsetX = 0;
				ctx.shadowOffsetY = 2;

				ctx.fillStyle = colorPrimary;
				ctx.fillRect(this.x,this.y,this.w,50);
				CtxUtils.resetShadown(ctx);

				ctx.font = '30px Arial';
				ctx.textAlign = 'center';
				ctx.fillStyle = 'white';
				ctx.fillText('Tabu Game',this.x+this.w/2,this.y+30+30/6);
			}
		},
		click: function (e) {
			this.view.click(e);
		},
		touch: function(e){
			this.view.touch(e);
		}
	});


	srv.add("mouseUtils", new MouseUtils());

	var q = document.querySelector.bind(document);

	var body = q('body');
	var canvas = document.createElement('canvas');
	canvas.id = 'game_canvas';

	var defCanvasWH = function(w, h) {
		canvas.width = w;
		canvas.height = h;
	};
	defCanvasWH(body.clientWidth, body.clientHeight);

	body.appendChild(canvas);

	srv.add('ctx', canvas.getContext('2d'));
	
	var g = new Game(canvas.width, canvas.height);

	canvas.addEventListener('click', function(e){
		//console.log('click');
		g.click.call(g,e);
	});
	canvas.addEventListener('touchstart',function(e){
		//console.log('touchstart');
		g.touch.call(g,e);
	});
	canvas.addEventListener('touchcancel',function(e){
		//console.log('touchcancel');
		g.touch.call(g,e);
	});
	canvas.addEventListener('touchmove',function(e){
		//console.log('touchmove');
		g.touch.call(g,e);
		e.stopPropagation();
		e.preventDefault();
	});
	canvas.addEventListener('touchend',function(e){
		//console.log('touchend');
		g.touch.call(g,e);
	});

	var getW = function(){
		return screen.width;
	};
	var getH = function(){
		return screen.height;
	};

	var sw = getW();
	var sh = getH();
	var resize = function () {
		if ((getW() == sh && getH() == sw)
			|| (getW() == sw && getH() == sh)) {
			console.log('start resizing', getW(), getH());
			defCanvasWH(body.clientWidth, body.clientHeight);
			g.resize(canvas.width, canvas.height);
			console.log('finally resizing');
		}
	};
	
	window.addEventListener('resize',function(){
		console.log('resize',getW(),getH());
		resize();
	});

	g.start.call(g);
})