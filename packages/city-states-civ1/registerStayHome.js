"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerStayHome = exports.STAY_HOME_PRIORITY = void 0;
const registerStayHome_1 = require("@civ-clone/city-states/registerStayHome");
var registerStayHome_2 = require("@civ-clone/city-states/registerStayHome");
Object.defineProperty(exports, "STAY_HOME_PRIORITY", { enumerable: true, get: function () { return registerStayHome_2.STAY_HOME_PRIORITY; } });
/** City states' computer players keep to their city in `game` (city-states' `StayHome`). */
const registerStayHome = (game) => (0, registerStayHome_1.registerStayHome)(game, 'city-states-civ1');
exports.registerStayHome = registerStayHome;
exports.default = exports.registerStayHome;
//# sourceMappingURL=registerStayHome.js.map