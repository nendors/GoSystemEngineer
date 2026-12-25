"use strict";
const assert=require("node:assert/strict"),UI=require("../assets/career-ui");
const ui=UI.create({});
const views=["english-open","english-page","english-retry","page","work-setup","trace-page","evidence","changes","staff-view","market-history","people-back","market-view","contract","offer-page","era","titles","growth-back","tech","reviews","review-page","project-back","back","annual","logs","ledger","overview","timeline","risk","trend"];
const changes=["english-answer","work-plan","intro","start","optional","answer","next","continue","advance","recover","bridge","borrow","defer","hire","change-accept","change-decline","change-chase","staff-train","staff-assign","accept","accept-advance","decline","equip","chase","unknown"];
for(const action of views)assert.equal(ui.isViewAction(action),true,action);
for(const action of changes)assert.equal(ui.isViewAction(action),false,action);
console.log("PASS explicit career view routes and state-changing routes stay distinct.");
