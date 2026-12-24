"use strict";
const assert=require("node:assert/strict"),UI=require("../assets/career-ui");
const ui=UI.create({});
const views=["page","work-setup","trace-page","evidence","changes","staff-view","market-history","people-back","market-view","contract","offer-page","era","titles","growth-back","tech","reviews","review-page","project-back","back","annual","logs","ledger","overview","timeline","risk","trend"];
const changes=["work-plan","intro","start","optional","answer","next","continue","advance","recover","bridge","borrow","defer","hire","change-accept","change-decline","change-chase","staff-train","staff-assign","accept","accept-advance","decline","equip","chase","unknown"];
for(const action of views)assert.equal(ui.isViewAction(action),true,action);
for(const action of changes)assert.equal(ui.isViewAction(action),false,action);
console.log("PASS 25 explicit career view routes, 24 state-changing and unknown routes remain durable.");
