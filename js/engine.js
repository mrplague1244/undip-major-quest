const QuestEngine = (() => {
  let state;
  const fresh=()=>({stage:1,index:0,scores:{},clusterScores:{},selectedCluster:null,lastCluster:null,extra:null,historyStack:[],answers:[]});
  function begin(){state=fresh();return state}
  function stageQuestions(){return state.stage===1?(state.extra?[...STAGE1_QUESTIONS,state.extra]:STAGE1_QUESTIONS):(STAGE2_QUESTIONS[state.selectedCluster]||[])}
  function current(){return stageQuestions()[state.index]}
  function answer(option){
    const snap=JSON.parse(JSON.stringify({stage:state.stage,index:state.index,scores:state.scores,clusterScores:state.clusterScores,selectedCluster:state.selectedCluster,lastCluster:state.lastCluster,extra:state.extra,answers:state.answers}));state.historyStack.push(snap);
    const weights=option.weights||{};Object.entries(weights).forEach(([id,n])=>{if(state.stage===1)state.clusterScores[id]=(state.clusterScores[id]||0)+n;else state.scores[id]=(state.scores[id]||0)+n});state.answers.push(option.text);
    if(state.stage===1)state.lastCluster=Object.keys(weights)[0];state.index++;
    if(state.stage===1&&state.index>=stageQuestions().length){const max=Math.max(...Object.values(state.clusterScores)),top=Object.keys(state.clusterScores).filter(k=>state.clusterScores[k]===max);if(top.length>1&&!state.extra){state.extra={text:"Dua dunia sama-sama memanggilmu. Kalau harus memilih satu, kamu lebih tertarik ke…",options:top.map(id=>({text:CLUSTERS[id].name,weights:{[id]:2}}))};return "question"}state.selectedCluster=top[0];state.stage=2;state.index=0;return "gate"}
    return state.index>=stageQuestions().length?"result":"question";
  }
  function back(){if(!state.historyStack.length)return false;const s=state.historyStack.pop();Object.assign(state,s);return true}
  function result(scope="all"){
    const inCluster=SAMPLE_MAJORS.filter(m=>m.cluster===state.selectedCluster);let list=inCluster.filter(m=>scope==="all"||m.campus==="Tembalang"||m.campus==="Pleburan");if(!list.length)list=inCluster;
    const seed=state.answers.join("|"),hash=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}h^=h>>>16;h=Math.imul(h,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return h>>>0},isMain=m=>m.campus==="Tembalang"||m.campus==="Pleburan";
    list=list.map(m=>({...m,score:state.scores[m.id]||0,tie:hash(seed+m.id)})).sort((a,b)=>b.score-a.score||isMain(b)-isMain(a)||a.tie-b.tie);
    const top=list[0]||SAMPLE_MAJORS[0], maxPossible=Math.max(1,stageQuestions().length*3), matchPercent=Math.min(98,Math.max(55,Math.round(55+(top.score/maxPossible)*43)));
    return {top,runners:list.slice(1,3),matchPercent};
  }
  return {begin,current,answer,back,get state(){return state},result};
})();
