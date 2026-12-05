import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateTreeCost } from '../src/lib/tree-cost.ts';
const base={size:'medium',access:'open',proximity:'clear',condition:'standing',stump:false,count:1};
test('documented worked example includes all adjustments and stump allowance',()=>{
 const r=estimateTreeCost({...base,access:'limited',proximity:'structure',stump:true});
 assert.equal(r.low,1350);assert.equal(r.high,3500);
});
test('multiple trees scale removal and stump separately',()=>{
 const r=estimateTreeCost({...base,count:3,stump:true});
 assert.equal(r.low,2700);assert.equal(r.high,7200);
});
test('electrical and emergency work do not receive an automated price',()=>{
 for(const input of [{...base,proximity:'power'},{...base,condition:'emergency'}]) {
  const r=estimateTreeCost(input);assert.equal(r.specialist,true);assert.equal(r.high,0);
 }
});
test('invalid selections and counts fail rather than return misleading totals',()=>{
 for(const change of [{count:0},{count:11},{count:1.5},{count:NaN},{size:'unknown'},{access:'unknown'},{proximity:'unknown'},{condition:'unknown'}])assert.throws(()=>estimateTreeCost({...base,...change}));
});
test('every routine combination yields a positive ordered range',()=>{
 for(const size of ['small','medium','large','xl'])for(const access of ['open','limited','tight'])for(const condition of ['standing','dead','fallen'])for(const proximity of ['clear','structure']) {
 const r=estimateTreeCost({...base,size,access,condition,proximity});assert.ok(r.low>0);assert.ok(r.high>=r.low);
 }
});
