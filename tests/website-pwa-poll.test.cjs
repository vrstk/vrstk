"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),{poll}=require("./helpers/pwa-poll.cjs");
const navigationError=()=>Error("page.evaluate: Execution context was destroyed, most likely because of a navigation");
test("bootstrap retries a transient navigation and requires a real positive result",async()=>{let calls=0;await poll(async()=>{calls++;if(calls===1)throw navigationError();return calls===3},"initial",500,{allowInitialNavigation:true,interval:1});assert.equal(calls,3)});
test("draft and rollback polling never tolerates navigation",async()=>{let calls=0;await assert.rejects(poll(async()=>{calls++;throw navigationError()},"draft",500,{interval:1}),/Execution context was destroyed/);assert.equal(calls,1)});
test("bootstrap does not mask unrelated errors",async()=>{await assert.rejects(poll(async()=>{throw Error("Target page has been closed")},"initial",500,{allowInitialNavigation:true,interval:1}),/Target page has been closed/)});
test("bootstrap times out instead of treating navigation as success",async()=>{await assert.rejects(poll(async()=>{throw navigationError()},"initial",20,{allowInitialNavigation:true,interval:1}),/initial timed out/);});
