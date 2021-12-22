(function (){

	Array.prototype.for = function (callback, thisObj) {
		thisObj = thisObj || this
		for (var i = 0; i < this.length; i++) {
			callback.call(thisObj, this[i], i)
		}
	}

	HTMLElement.prototype.attr = function (name, value) {
		if (value == null) {
			return this.getAttribute(name)
		}
		this.setAttribute(name,value)
	}

	Number.prototype.abs = function(){
		return Math.abs(this)
	}

	Number.prototype.round = function(scale) {
		return parseFloat(this.toFixed(scale))
	}

	window.OOP = {
		create: function (SuperType, Type) {
			var extending = arguments.length === 2

			if (!extending) {
				Type = SuperType
			} else {
				Type.$super = SuperType.$type
			}

			var klass = function() {
				var self = this
				var type = this.$type
				for (var p in type) {
					if (typeof type[p] === 'function') {
						self[p] = type[p].bind(self)
					}
				}
				
				self = this
				type = this.$type.$super
				while (type) {
					self.$super = { $type: type }

					for (var p in type) {
						if (typeof type[p] === 'function') {
							self.$super[p] = type[p].bind(self.$super)
						}
					}

					type = type.$super
					self = self.$super
				}

				var that = this
				while (that) {

					self = that
					type = that.$type.$super
					while (type) {

						for (var p in type) {
							if (typeof type[p] === 'function' && !that[p]) {
								that[p] = type[p].bind(self.$super)
							}
						}

						type = type.$super
						self = self.$super
					}
					
					that = that.$super
				}

				self = this

				if (this.initialize) {
					this.initialize.apply(this, arguments)
				}
			}

			klass.$type = Type
			klass.prototype.$type = Type

			return klass
		}
	}

})();

/*
var BrunoX = OOP.create({
	initialize: function (c) {
		console.log('initialize Bruno');
		console.log(this);
		this.name = 'Bruno Moreira Mota';
		this.name += c;
	},
	getName: function () {
		console.log(this);
		return this.name;
	},
	setName: function (name) {
		this.name = name;
	}
});

var BrunoX2 = OOP.create(BrunoX,{
	initialize: function (c) {
		console.log('initialize Bruno2');
		console.log(this);
		this.name = 'bruno2';
		this.idade = 23;
		this.$super.initialize(c);
	},
	getIdade: function () {
		return this.idade;
	}
});

var BrunoX3 = OOP.create(BrunoX2,{
	initialize: function (c) {
		console.log('initialize Bruno3');
		console.log(this);
		this.cpf = '111.236.866-37';
		this.name = 'bruno3';
		this.$super.initialize(c);
	},
	getCPF: function (){
		return this.cpf;
	}
});

var BrunoX4 = OOP.create(BrunoX3,{
	initialize: function (c) {
		this.$super.initialize(c);
		this.end = 'rua ' + c;
	},
	getEnd: function () {
		return this.end;
	}
});
*/