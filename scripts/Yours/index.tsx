import{Button as Al,Device as of,HStack as Sl,Image as Ay,Label as Sy,Navigation as vf,GeometryReader as Ty,Script as kf,Spacer as Ey,Tab as Cy,TabView as Py,Text as Vi,VStack as Gi,ZStack as Af,useEffect as Sf,useMemo as ns,useObservable as Dy,useRef as bf,useState as Ie}from"scripting";var Qr=[{remoteId:73,key:"built_in:bench_press",japaneseName:"ベンチプレス",chineseName:"杠铃卧推",englishName:"Bench Press",bodyPart:"胸",equipment:"卧推凳、杠铃",primaryMuscles:"胸大肌 · 三头 · 前束",description:"仰卧在卧推凳上，肩胛下沉稳定，控制杠铃降至胸前，用胸部和三头协同推起。握距可调节侧重不同胸区。",imagePaths:[],isCustom:!1},{remoteId:184,key:"built_in:deadlift",japaneseName:"デッドリフト",chineseName:"传统硬拉",englishName:"Deadlifts",bodyPart:"背",equipment:"杠铃",primaryMuscles:"臀腿后侧 · 背部 · 核心",description:"双脚与肩同宽站于杠铃后方，保持背部挺直，双手握杠，髋膝协同发力将杠铃拉起至站直，控制下放归位。",imagePaths:[],isCustom:!1},{remoteId:348,key:"built_in:lateral_raise",japaneseName:"ダンベルサイドレイズ",chineseName:"哑铃侧平举",englishName:"Lateral Raises",bodyPart:"肩",equipment:"哑铃",primaryMuscles:"三角肌中束",description:"双手持哑铃置于身体两侧，手肘微屈，向两侧抬起至肩部高度，顶峰稍停后控制下放，全程避免耸肩借力。",imagePaths:[],isCustom:!1},{remoteId:615,key:"built_in:barbell_squat",japaneseName:"バーベルスクワット",chineseName:"杠铃深蹲",englishName:"Squats",bodyPart:"腿",equipment:"杠铃",primaryMuscles:"股四头 · 臀部 · 核心",description:"杠铃置于斜方肌上方，双脚与肩同宽，膝盖顺着脚尖方向缓慢下蹲至大腿与地面平行，保持核心收紧后站起。",imagePaths:[],isCustom:!1},{remoteId:458,key:"built_in:plank",japaneseName:"プランク",chineseName:"平板支撑",englishName:"Plank",bodyPart:"核心",equipment:"自重",primaryMuscles:"腹直肌 · 腹斜肌 · 核心稳定",description:"前臂撑地，身体保持一条直线，收紧腹部和臀部，避免塌腰或抬臀，保持自然呼吸尽量坚持。",imagePaths:[],isCustom:!1}];function Hn(e,t){let n=Qr.find(r=>r.key===e);return n?t==="ja"?n.japaneseName:t==="en"&&n.englishName?n.englishName:n.chineseName:e}function ss(e){return{schemaVersion:()=>e.schemaVersion(),execute:(t,n)=>e.execute(t,n),fetchAll:(t,n)=>e.fetchAll(t,n),async fetchOne(t,n){try{let r=await e.fetchOne(t,n);return r===void 0?null:r}catch{return null}},transaction:t=>e.transaction(t.map(n=>({sql:n.sql,args:n.args??null})),{kind:"immediate"})}}function On(e){return e?1:0}function Jn(e){return e===1||e===!0||e==="1"}function To(e,t){if(typeof e!="string"||!e.trim())return t;try{return JSON.parse(e)}catch{return t}}var Ur=["great","good","meh","tired","sore"];function Zo(e){return e&&Ur.includes(e)?e:null}function Ze(e){return e==="free"?"free":"standard"}function Kt(e,t){return Ze(e)==="free"?typeof t=="number"&&Number.isFinite(t)&&t>0?Math.floor(t):1:typeof t=="number"&&Number.isFinite(t)&&t>0?Math.floor(t):3}function Wt(){let e=globalThis;return typeof e.crypto?.randomUUID=="function"?e.crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,t=>{let n=Math.floor(Math.random()*16);return(t==="x"?n:n&3|8).toString(16)})}function Ne(){return Math.floor(Date.now()/1e3)}function tn(e){let t=new Date(e*1e3),n=t.getFullYear(),r=String(t.getMonth()+1).padStart(2,"0"),o=String(t.getDate()).padStart(2,"0");return`${n}-${r}-${o}`}function Cl(e){return e?e.split(/\r?\n/).map(n=>n.trim()).filter(n=>n.length>0&&!n.includes("未完成训练计划")).join(`
`):""}function ls(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),chineseName:String(e.chinese_name??""),englishName:String(e.english_name??""),bodyPart:String(e.body_part??""),equipment:String(e.equipment??""),primaryMuscles:String(e.primary_muscles??""),description:String(e.description??""),imagePaths:To(e.image_paths_json,[]),isCustom:Jn(e.is_custom),syncStatus:String(e.sync_status??"pending"),deleted:Jn(e.deleted),createdAt:Number(e.created_at??0),updatedAt:Number(e.updated_at??0)}}var _o=class{db;constructor(t){this.db=t}async countAll(){let t=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM custom_exercises");return Number(t?.cnt??0)}async seedIfEmpty(t){if(await this.countAll()>0||t.length===0)return 0;let r=Ne(),o=t.map(i=>({sql:`INSERT INTO custom_exercises
        (sync_id, remote_id, chinese_name, english_name, body_part, equipment, primary_muscles,
         description, image_paths_json, is_custom, sync_status, deleted, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', 0, ?, ?)`,args:[Wt(),i.remoteId??null,i.chineseName.trim(),(i.englishName??"").trim(),i.bodyPart.trim(),(i.equipment??"").trim(),(i.primaryMuscles??"").trim(),(i.description??"").trim(),JSON.stringify(i.imagePaths??[]),On(i.isCustom??!1),r,r]}));return await this.db.transaction(o),t.length}async listExercises(t){let n=t?.includeDeleted?"":"WHERE deleted = 0";return(await this.db.fetchAll(`SELECT * FROM custom_exercises ${n} ORDER BY body_part ASC, chinese_name ASC, id ASC`)).map(ls)}async getById(t){let n=await this.db.fetchOne("SELECT * FROM custom_exercises WHERE id = ?",[t]);return n?ls(n):null}async getBySyncId(t){let n=await this.db.fetchOne("SELECT * FROM custom_exercises WHERE sync_id = ?",[t]);return n?ls(n):null}async findByName(t){let n=t.trim().toLowerCase();return n?(await this.listExercises()).find(o=>o.chineseName.trim().toLowerCase()===n||o.englishName.trim().toLowerCase()===n)??null:null}async saveExercise(t){let n=Ne(),r=t.id!=null?await this.getById(t.id):t.syncId?await this.getBySyncId(t.syncId):null,o=r?.syncId||t.syncId||Wt(),i=t.chineseName.trim(),a=(t.englishName??r?.englishName??"").trim(),l=t.bodyPart.trim(),u=(t.equipment??r?.equipment??"").trim(),s=(t.primaryMuscles??r?.primaryMuscles??"").trim(),d=(t.description??r?.description??"").trim(),c=t.imagePaths??r?.imagePaths??[],f=t.isCustom??r?.isCustom??!0;r?await this.db.execute(`UPDATE custom_exercises
         SET remote_id = ?, chinese_name = ?, english_name = ?, body_part = ?,
             equipment = ?, primary_muscles = ?, description = ?, image_paths_json = ?,
             is_custom = ?, sync_status = 'pending', deleted = 0, updated_at = ?
         WHERE id = ?`,[t.remoteId??r.remoteId,i,a,l,u,s,d,JSON.stringify(c),On(f),n,r.id]):await this.db.execute(`INSERT INTO custom_exercises
          (sync_id, remote_id, chinese_name, english_name, body_part, equipment, primary_muscles,
           description, image_paths_json, is_custom, sync_status, deleted, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,[o,t.remoteId??null,i,a,l,u,s,d,JSON.stringify(c),On(f),n,n]);let p=await this.getBySyncId(o);if(!p)throw new Error("Failed to read back saved exercise");return p}async deleteExercise(t){let n=Ne();await this.db.execute("UPDATE custom_exercises SET deleted = 1, sync_status = 'pending', updated_at = ? WHERE id = ?",[n,t])}resolveImagePath(t,n){let r=t.trim();if(!r)return"";let o=Math.max(r.lastIndexOf("/"),r.lastIndexOf("\\")),i=o>=0?r.slice(o+1):r;return`${n.endsWith("/")?n.slice(0,-1):n}/${i}`}};function Cf(e){return Ze(e.recordMode)==="free"?0:(Number(e.weight)||0)*(Number(e.reps)||0)}function Pf(e,t,n=1){let r=new Date(t*1e3);switch(r.setHours(0,0,0,0),e){case"day":return Math.floor(r.getTime()/1e3);case"week":{let o=r.getDay(),a=((o===0?7:o)-n+7)%7;return r.setDate(r.getDate()-a),Math.floor(r.getTime()/1e3)}case"month":return r.setDate(1),Math.floor(r.getTime()/1e3);case"year":return r.setMonth(0,1),Math.floor(r.getTime()/1e3)}}function Pl(e,t){let n=t.filter(i=>Ze(i.recordMode)!=="free"),r=n.reduce((i,a)=>i+Cf(a),0),o=e.reduce((i,a)=>a.endedAt==null||a.endedAt<a.startedAt?i:i+(a.endedAt-a.startedAt),0);return{sessionCount:e.length,setCount:n.length,totalVolume:r,durationSeconds:o,freeRecordCount:t.length-n.length}}function Dl(e){let t=new Map;for(let n of e){if(!n.sets&&!n.free&&n.endedAt!=null)continue;let r=new Date(n.startedAt*1e3),o=tn(n.startedAt),i=t.get(o);i||(i={dateKey:o,year:r.getFullYear(),month:r.getMonth()+1,day:r.getDate(),sessionCount:0,setCount:0,freeRecordCount:0,totalVolume:0,durationSeconds:0,mood:null,dayNames:[],notes:[],userNotes:[],incomplete:!1},t.set(o,i)),i.sessionCount+=1,i.setCount+=n.sets,i.freeRecordCount+=n.free,i.totalVolume+=n.volume,n.endedAt!=null&&n.endedAt>=n.startedAt&&(i.durationSeconds+=n.endedAt-n.startedAt);let a=Zo(n.mood);a&&(i.mood=a);let l=n.dayName.trim();l&&!i.dayNames.includes(l)&&i.dayNames.push(l);let u=n.note.trim();if(u){i.notes.push(u);let s=Cl(u);s&&i.userNotes.push(s),u.includes("未完成训练计划")&&(i.incomplete=!0)}}return t}function Bl(e,t,n=1){let r={day:0,week:0,month:0,year:0},o=Object.keys(r),i=o.map(u=>tn(Pf(u,t,n))),a=null,l=0;for(let[u,s]of e)!s.setCount&&!s.freeRecordCount||((!a||u<a)&&(a=u),l++,o.forEach((d,c)=>{u>=i[c]&&(r[d]+=s.totalVolume)}));return{firstWorkoutDayKey:a,totalWorkoutDays:l,volumeByRange:r}}function qi(e){return!Number.isFinite(e)||e===0?"0":Math.abs(e-Math.round(e))<.001?Math.round(e).toLocaleString("en-US"):e.toFixed(1)}function Zi(e){let t=Math.max(0,Math.floor(e)),n=Math.floor(t/3600),r=Math.floor(t%3600/60),o=t%60;return n>0?`${n}:${String(r).padStart(2,"0")}:${String(o).padStart(2,"0")}`:`${r}:${String(o).padStart(2,"0")}`}function wo(e){let t=typeof e=="string"?{name:e}:e,n=Ze(t.recordMode);return{...t.syncId?{syncId:t.syncId}:{},exerciseName:String(t.name??t.exerciseName??"").trim(),exerciseId:t.exerciseId??null,exerciseSyncId:t.exerciseSyncId??null,targetSets:Kt(n,t.targetSets),targetReps:t.targetReps??(n==="free"?null:8),targetWeight:t.targetWeight??null,targetDurationSeconds:t.targetDurationSeconds??(n==="free"?0:null),restSeconds:t.targetRestSeconds??t.restSeconds??null,recordMode:n,note:t.note??""}}function xo(e){let t=wo(e);return{syncId:t.syncId||void 0,name:t.exerciseName,targetSets:t.targetSets,targetReps:t.targetReps??8,targetWeight:t.targetWeight??void 0,targetRestSeconds:t.restSeconds??void 0,targetDurationSeconds:t.targetDurationSeconds??void 0,recordMode:t.recordMode==="free"?"free":void 0,note:t.note?.trim()||void 0,exerciseId:t.exerciseId??void 0,exerciseSyncId:t.exerciseSyncId??void 0}}async function Il(e){for(let[t,n]of[["local_training_days","actions_json"],["local_workout_sessions","actions_snapshot_json"]]){let r=0;for(;;){let o=await e.fetchAll(`SELECT id, ${n} AS raw FROM ${t} WHERE id > ? AND instr(${n}, '"exerciseName"') > 0 ORDER BY id LIMIT 100`,[r]),i=[];for(let{id:a,raw:l}of o){r=a;let u;try{u=JSON.parse(l)}catch{continue}if(!Array.isArray(u))continue;let s=!1,d=u.map(c=>{if(!c||typeof c.exerciseName!="string"||c.name!=null)return c;s=!0;let{exerciseName:f,restSeconds:p,...m}=c;return{...m,name:f,targetRestSeconds:m.targetRestSeconds??p??void 0}});s&&i.push({sql:`UPDATE ${t} SET ${n} = ? WHERE id = ? AND ${n} = ?`,args:[JSON.stringify(d),a,l]})}if(i.length&&await e.transaction(i),o.length<100)break}}}function ds(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),name:String(e.name??""),totalWeeks:Number(e.total_weeks??4),daysPerWeek:Number(e.days_per_week??4),archived:Jn(e.archived),completedWeeks:To(e.completed_weeks_json,[]),syncStatus:String(e.sync_status??"pending"),deleted:Jn(e.deleted),createdAt:Number(e.created_at??0),updatedAt:Number(e.updated_at??0)}}var _i="SELECT MAX(id) FROM local_training_days GROUP BY routine_id, week, day";function cs(e){let t=To(e.actions_json,[]);return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),routineId:Number(e.routine_id),week:Number(e.week),day:Number(e.day),name:String(e.name??""),actions:t.map(wo),syncStatus:String(e.sync_status??"pending"),updatedAt:Number(e.updated_at??0)}}function $o(e){let t=To(e.actions_snapshot_json,[]);return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),routineId:Number(e.routine_id),dayId:e.day_id==null?null:Number(e.day_id),routineNameSnapshot:String(e.routine_name_snapshot??""),routineSyncIdSnapshot:String(e.routine_sync_id_snapshot??""),dayNameSnapshot:String(e.day_name_snapshot??""),dayWeekSnapshot:e.day_week_snapshot==null?null:Number(e.day_week_snapshot),dayIndexSnapshot:e.day_index_snapshot==null?null:Number(e.day_index_snapshot),daySyncIdSnapshot:String(e.day_sync_id_snapshot??""),actionsSnapshot:t.map(wo),actionsCustomized:Jn(e.actions_customized),startedAt:Number(e.started_at??0),endedAt:e.ended_at==null?null:Number(e.ended_at),note:String(e.note??""),mood:Zo(e.mood),syncStatus:String(e.sync_status??"pending"),updatedAt:Number(e.updated_at??0)}}function $i(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),sessionId:Number(e.session_id),routineId:Number(e.routine_id),dayId:e.day_id==null?null:Number(e.day_id),exerciseName:String(e.exercise_name??""),actionIndex:Number(e.action_index??-1),setIndex:Number(e.set_index??1),weight:Number(e.weight??0),reps:Number(e.reps??0),rir:e.rir==null?null:Number(e.rir),durationSeconds:Number(e.duration_seconds??0),actualWeight:e.actual_weight==null?null:Number(e.actual_weight),actualReps:e.actual_reps==null?null:Number(e.actual_reps),actualDurationSeconds:e.actual_duration_seconds==null?null:Number(e.actual_duration_seconds),restSeconds:e.rest_seconds==null?null:Number(e.rest_seconds),hasActualValues:Jn(e.has_actual_values),recordMode:Ze(e.record_mode),note:String(e.note??""),noteEdited:Jn(e.note_edited),syncStatus:String(e.sync_status??"pending"),createdAt:Number(e.created_at??0)}}function Df(e){return{id:Number(e.id),sessionId:Number(e.session_id),actionIndex:Number(e.action_index),setIndex:Number(e.set_index),weightText:String(e.weight_text??""),repsText:String(e.reps_text??""),durationText:String(e.duration_text??""),restText:String(e.rest_text??""),noteText:String(e.note_text??""),noteEdited:Jn(e.note_edited),updatedAt:Number(e.updated_at??0)}}var ei=class{db;getDeviceId;constructor(t,n=()=>"local-device"){this.db=t,this.getDeviceId=n}queueStep(t,n,r,o,i,a){return{sql:`INSERT INTO local_sync_queue
        (event_id, device_id, entity_type, entity_id, entity_sync_id, action, payload, status, attempts, created_at, updated_at)
        VALUES (?, ?, ?, (${n}), ?, ?, ?, 'pending', 0, ?, ?)`,args:[Wt(),this.getDeviceId(),t,`${t}:${r}`,o,JSON.stringify(i),a,a]}}async listRoutines(t){let n=[];t?.includeDeleted||n.push("deleted = 0"),t?.includeArchived===!1&&n.push("archived = 0");let r=n.length>0?`WHERE ${n.join(" AND ")}`:"";return(await this.db.fetchAll(`SELECT *, (SELECT count(*) FROM local_training_days d
         WHERE d.routine_id = local_routines.id AND d.id IN (${_i}) AND json_array_length(d.actions_json) > 0) AS scheduled_days
       FROM local_routines ${r} ORDER BY archived ASC, updated_at DESC, id DESC`)).map(i=>({...ds(i),scheduledDays:Number(i.scheduled_days)}))}async getRoutine(t){let n=await this.db.fetchOne("SELECT * FROM local_routines WHERE id = ?",[t]);return n?ds(n):null}async getRoutineBySyncId(t){let n=await this.db.fetchOne("SELECT * FROM local_routines WHERE sync_id = ?",[t]);return n?ds(n):null}async listDaysForRoutine(t){return(await this.db.fetchAll(`SELECT * FROM local_training_days WHERE routine_id = ? AND id IN (${_i}) ORDER BY week, day`,[t])).map(cs)}async getTrainingDay(t){let n=await this.db.fetchOne("SELECT * FROM local_training_days WHERE id = ?",[t]);return n?cs(n):null}async saveRoutine(t){let n=Ne(),r=Math.max(1,Math.floor(t.totalWeeks??4)),o=Math.max(1,Math.floor(t.daysPerWeek??4)),i=t.archived??!1,a=[...new Set(t.completedWeeks??[])].sort((f,p)=>f-p),l=t.id!=null?await this.getRoutine(t.id):t.syncId?await this.getRoutineBySyncId(t.syncId):null,u=l?.syncId||t.syncId||Wt(),s=[];if(l?s.push({sql:`UPDATE local_routines
          SET name = ?, total_weeks = ?, days_per_week = ?, archived = ?, completed_weeks_json = ?,
              sync_status = 'pending', deleted = 0, updated_at = ?
          WHERE id = ?`,args:[t.name.trim(),r,o,On(i),JSON.stringify(a),n,l.id]}):s.push({sql:`INSERT INTO local_routines
          (sync_id, name, total_weeks, days_per_week, archived, completed_weeks_json, sync_status, deleted, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,args:[u,t.name.trim(),r,o,On(i),JSON.stringify(a),n,n]}),t.days)for(let f of t.days){let p=JSON.stringify(f.actions.map(xo)),m=f.syncId||Wt(),h=`SELECT id FROM local_routines WHERE sync_id = '${u.replace(/'/g,"''")}'`;s.push({sql:`UPDATE local_training_days
            SET name = ?, actions_json = ?, sync_status = 'pending', updated_at = ?
            WHERE routine_id = (${h}) AND week = ? AND day = ?`,args:[f.name.trim(),p,n,f.week,f.day]}),s.push({sql:`INSERT INTO local_training_days
            (sync_id, routine_id, week, day, name, actions_json, sync_status, updated_at)
            SELECT ?, (${h}), ?, ?, ?, ?, 'pending', ?
            WHERE NOT EXISTS (
              SELECT 1 FROM local_training_days
              WHERE routine_id = (${h}) AND week = ? AND day = ?
            )`,args:[m,f.week,f.day,f.name.trim(),p,n,f.week,f.day]})}let d=`SELECT id FROM local_routines WHERE sync_id = '${u.replace(/'/g,"''")}'`;s.push(this.queueStep("routine",d,u,"upsert",{syncId:u,name:t.name.trim(),totalWeeks:r,daysPerWeek:o,archived:i,completedWeeks:a,deleted:!1,updatedAt:n},n)),await this.db.transaction(s);let c=await this.getRoutineBySyncId(u);if(!c)throw new Error("Failed to read back saved routine");return c}async saveTrainingDay(t,n,r,o,i){let a=Ne(),l=JSON.stringify(i.map(xo)),u=await this.db.fetchOne(`SELECT * FROM local_training_days WHERE routine_id = ? AND week = ? AND day = ? AND id IN (${_i})`,[t,n,r]),s=await this.getRoutine(t);if(!s)throw new Error(`Routine ${t} not found`);let d=[];u?d.push({sql:"UPDATE local_training_days SET name = ?, actions_json = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[o.trim(),l,a,Number(u.id)]}):d.push({sql:`INSERT INTO local_training_days (sync_id, routine_id, week, day, name, actions_json, sync_status, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,args:[Wt(),t,n,r,o.trim(),l,a]}),d.push({sql:"UPDATE local_routines SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,t]}),d.push(this.queueStep("routine",`SELECT ${t}`,s.syncId,"upsert",{syncId:s.syncId,updatedAt:a},a)),await this.db.transaction(d);let c=await this.db.fetchOne(`SELECT * FROM local_training_days WHERE routine_id = ? AND week = ? AND day = ? AND id IN (${_i})`,[t,n,r]);if(!c)throw new Error("Failed to read back training day");return cs(c)}async setRoutineArchived(t,n){let r=await this.getRoutine(t);if(!r)return;let o=Ne();await this.db.transaction([{sql:"UPDATE local_routines SET archived = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[On(n),o,t]},this.queueStep("routine",`SELECT ${t}`,r.syncId,"upsert",{syncId:r.syncId,archived:n,updatedAt:o},o)])}async toggleRoutineWeekCompleted(t,n){let r=await this.getRoutine(t);if(!r)return[];let o=new Set(r.completedWeeks);o.has(n)?o.delete(n):o.add(n);let i=[...o].sort((l,u)=>l-u),a=Ne();return await this.db.transaction([{sql:"UPDATE local_routines SET completed_weeks_json = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[JSON.stringify(i),a,t]},this.queueStep("routine",`SELECT ${t}`,r.syncId,"upsert",{syncId:r.syncId,completedWeeks:i,updatedAt:a},a)]),i}async deleteRoutine(t){let n=await this.getRoutine(t);if(!n)return;let r=Ne();await this.db.transaction([{sql:"UPDATE local_routines SET deleted = 1, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[r,t]},this.queueStep("routine",`SELECT ${t}`,n.syncId,"delete",{syncId:n.syncId,deleted:!0,updatedAt:r},r)])}async startSessionFromDay(t,n){let r=await this.getRoutine(t);if(!r)throw new Error(`Routine ${t} not found`);let o=await this.getTrainingDay(n);if(!o)throw new Error(`TrainingDay ${n} not found`);let i=Ne(),a=Wt();await this.db.transaction([{sql:`INSERT INTO local_workout_sessions
          (sync_id, routine_id, day_id, routine_name_snapshot, routine_sync_id_snapshot,
           day_name_snapshot, day_week_snapshot, day_index_snapshot, day_sync_id_snapshot,
           actions_snapshot_json, actions_customized, started_at, ended_at, note, mood, sync_status, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL, '', '', 'pending', ?)`,args:[a,r.id,o.id,r.name,r.syncId,o.name,o.week,o.day,o.syncId,JSON.stringify(o.actions.map(xo)),i,i]},this.queueStep("workout_session",`SELECT id FROM local_workout_sessions WHERE sync_id = '${a}'`,a,"upsert",{syncId:a,routineSyncId:r.syncId,daySyncId:o.syncId,routineNameSnapshot:r.name,dayNameSnapshot:o.name,startedAt:i,updatedAt:i},i)]);let l=await this.db.fetchOne("SELECT * FROM local_workout_sessions WHERE sync_id = ?",[a]);if(!l)throw new Error("Failed to read back created session");return $o(l)}async getSession(t){let n=await this.db.fetchOne("SELECT * FROM local_workout_sessions WHERE id = ?",[t]);return n?$o(n):null}async getSessionWithLogs(t){let n=await this.getSession(t);if(!n)return null;let r=await this.getLogsForSession(t),o=await this.getDraftsForSession(t);return{session:n,logs:r,drafts:o}}async getLogsForSession(t){return(await this.db.fetchAll(`SELECT * FROM local_workout_logs
       WHERE session_id = ?
       ORDER BY created_at ASC, id ASC, set_index ASC`,[t])).map($i)}async getDraftsForSession(t){return(await this.db.fetchAll(`SELECT * FROM local_workout_set_drafts
       WHERE session_id = ?
       ORDER BY action_index ASC, set_index ASC`,[t])).map(Df)}async findResumableSession(){let t=Ne(),n=await this.db.fetchOne(`SELECT s.* FROM local_workout_sessions s
       WHERE s.ended_at IS NULL AND s.started_at BETWEEN ? AND ?
         AND CASE WHEN json_valid(s.actions_snapshot_json) THEN json_array_length(s.actions_snapshot_json) > 0 ELSE 0 END
         AND (
         EXISTS (SELECT 1 FROM local_workout_logs WHERE session_id = s.id) OR
         EXISTS (SELECT 1 FROM local_workout_set_drafts WHERE session_id = s.id)
       )
       ORDER BY s.started_at DESC, s.id DESC LIMIT 1`,[t-1440*60,t]);if(!n)return null;let r=$o(n),o=await this.getLogsForSession(r.id),i=await this.getDraftsForSession(r.id);return{session:r,logs:o,drafts:i}}async upsertSetDraft(t){let n=this.draftStep(t);await this.db.execute(n.sql,n.args)}draftStep(t){return{sql:`INSERT INTO local_workout_set_drafts
        (session_id, action_index, set_index, weight_text, reps_text, duration_text, rest_text, note_text, note_edited, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (session_id, action_index, set_index)
       DO UPDATE SET
         weight_text = excluded.weight_text,
         reps_text = excluded.reps_text,
         duration_text = excluded.duration_text,
         rest_text = excluded.rest_text,
         note_text = excluded.note_text,
         note_edited = excluded.note_edited,
         updated_at = excluded.updated_at`,args:[t.sessionId,t.actionIndex,t.setIndex,t.weightText,t.repsText,t.durationText,t.restText,t.noteText,On(t.noteEdited),Ne()]}}async deleteSetDraft(t,n,r){await this.db.execute("DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ? AND set_index = ?",[t,n,r])}async deleteDraftsForAction(t,n){await this.db.execute("DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ?",[t,n])}async saveSetLog(t,n){let r=await this.db.fetchOne(`SELECT * FROM local_workout_logs
       WHERE session_id = ? AND action_index = ? AND set_index = ?
       ORDER BY id DESC LIMIT 1`,[t.sessionId,t.actionIndex,t.setIndex]),o=n&&!r?await this.restUpdateSteps(n.logId,n.seconds):[];return this.writeSetLog(t,r,!0,o)}completedNoteSteps(t,n,r){let o=t.syncId||Wt();return{steps:[this.draftStep(n),{sql:`UPDATE local_workout_logs SET note = ?, note_edited = 1, sync_id = ?, sync_status = 'pending'
              WHERE id = ? AND session_id = ?`,args:[n.noteText,o,t.id,n.sessionId]},{sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[r,n.sessionId]},this.queueStep("workout_log",`SELECT ${Number(t.id)}`,o,"upsert",{...t,syncId:o,note:n.noteText,noteEdited:!0,updatedAt:r},r)],apply:()=>Object.assign(t,{syncId:o,note:n.noteText,noteEdited:!0})}}async saveCompletedNote(t,n){let r=this.completedNoteSteps(t,n,Ne());await this.db.transaction(r.steps),r.apply()}async updateSetLog(t,n){let r=await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[t]);if(!r)throw new Error(`Workout log ${t} not found`);return this.writeSetLog({...$i(r),...n},r,!1)}async writeSetLog(t,n,r,o=[]){let i=this.appendLogSteps(t,n,r,o);await this.db.transaction(o);let a=n?await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[Number(n.id)]):await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE sync_id = ?",[i]);if(!a)throw new Error("Failed to read back saved log");return $i(a)}appendLogSteps(t,n,r,o,i){let a=Ne(),l=n?String(n.sync_id||Wt()):Wt(),u=Ze(t.recordMode);if(n)o.push({sql:`UPDATE local_workout_logs
          SET exercise_name = ?, weight = ?, reps = ?, rir = ?, duration_seconds = ?,
              actual_weight = ?, actual_reps = ?, actual_duration_seconds = ?,
              rest_seconds = ?, has_actual_values = 1, record_mode = ?,
              note = ?, note_edited = ?, sync_status = 'pending', sync_id = ?
          WHERE id = ?`,args:[t.exerciseName,t.weight,t.reps,t.rir??null,t.durationSeconds,t.actualWeight,t.actualReps,t.actualDurationSeconds,t.restSeconds,u,t.note,On(t.noteEdited),l,Number(n.id)]});else{let s=r?` WHERE NOT EXISTS (
        SELECT 1 FROM local_workout_logs WHERE session_id = ? AND action_index = ? AND set_index = ?
      ) AND EXISTS (SELECT 1 FROM local_workout_sessions WHERE id = ? AND ended_at IS NULL)`:"";o.push({sql:`INSERT INTO local_workout_logs
          (sync_id, session_id, routine_id, day_id, exercise_name, action_index, set_index,
           weight, reps, rir, duration_seconds, actual_weight, actual_reps, actual_duration_seconds,
           rest_seconds, has_actual_values, record_mode, note, note_edited, sync_status, created_at)
          SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 'pending', ?${s}`,args:[l,t.sessionId,t.routineId,t.dayId,t.exerciseName,t.actionIndex,t.setIndex,t.weight,t.reps,t.rir??null,t.durationSeconds,t.actualWeight,t.actualReps,t.actualDurationSeconds,t.restSeconds,u,t.note,On(t.noteEdited),i??a,...r?[t.sessionId,t.actionIndex,t.setIndex,t.sessionId]:[]]})}return r&&o.push({sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ? AND set_index = ?",args:[t.sessionId,t.actionIndex,t.setIndex]}),o.push({sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,t.sessionId]}),o.push(this.queueStep("workout_log",n?`SELECT id FROM local_workout_logs WHERE id = ${Number(n.id)}`:`SELECT id FROM local_workout_logs WHERE sync_id = '${l.replace(/'/g,"''")}'`,l,"upsert",{syncId:l,sessionId:t.sessionId,actionIndex:t.actionIndex,setIndex:t.setIndex,exerciseName:t.exerciseName,recordMode:u,weight:t.weight,reps:t.reps,durationSeconds:t.durationSeconds,restSeconds:t.restSeconds,note:t.note,noteEdited:t.noteEdited,updatedAt:a},a)),l}async saveHistory(t){let n=[];for(let{sessionId:r,meta:o,logs:i}of t){let a=await this.getSession(r);if(a?.endedAt==null)throw new Error("Session missing or still active");if(o&&n.push(...this.metaSteps(a,o)),!i.length)continue;let l=await this.getLogsForSession(r),u=l.reduce((s,d)=>Math.max(s,d.actionIndex+1),a.actionsSnapshot.length);for(let s of i)if(s.id>0){let d=l.find(c=>c.id===s.id);if(!d||d.syncId!==s.syncId)throw new Error("Workout log changed");this.appendLogSteps(s,{id:d.id,sync_id:d.syncId},!1,n)}else{let d={...s,sessionId:r,routineId:a.routineId,dayId:a.dayId,actionIndex:u++,setIndex:1};this.appendLogSteps(d,null,!1,n,o?.startedAt??a.startedAt)}}n.length&&await this.db.transaction(n)}async undoSetLog(t){let{sessionId:n,actionIndex:r,setIndex:o}=t,i=await this.db.fetchOne(`SELECT * FROM local_workout_logs
       WHERE session_id = ? AND action_index = ? AND set_index = ?
       LIMIT 1`,[n,r,o]);if(!i)throw new Error("Workout log not found");let a=Ne(),l=String(i.sync_id||""),u=[this.draftStep(t),{sql:"DELETE FROM local_workout_logs WHERE id = ?",args:[Number(i.id)]},{sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,n]}];l&&u.push(this.queueStep("workout_log",`SELECT ${Number(i.id)}`,l,"delete",{syncId:l,deleted:!0,updatedAt:a},a)),await this.db.transaction(u)}async updateLogRestSeconds(t,n){let r=await this.restUpdateSteps(t,n);r.length&&await this.db.transaction(r)}async restUpdateSteps(t,n){let r=await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[t]);if(!r||r.rest_seconds===n)return[];let o=Ne(),i=String(r.sync_id||""),a=[{sql:"UPDATE local_workout_logs SET rest_seconds = ?, sync_status = 'pending' WHERE id = ?",args:[n,t]}];return i&&a.push(this.queueStep("workout_log",`SELECT ${t}`,i,"upsert",{syncId:i,restSeconds:n,updatedAt:o},o)),a}async updateSessionActionsSnapshot(t,n,r){let o=await this.getSession(t);if(!o||o.endedAt!=null)throw new Error("Workout session is no longer active");let i=Ne();await this.db.transaction([{sql:`UPDATE local_workout_sessions
          SET actions_snapshot_json = ?, actions_customized = 1, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[JSON.stringify(n.map(xo)),i,t]},{sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ?",args:[t,r]},this.queueStep("workout_session",`SELECT ${t}`,o.syncId,"upsert",{syncId:o.syncId,actionsCustomized:!0,actionsSnapshot:n.map(xo),updatedAt:i},i)])}async finishSession(t,n={},r=[]){let o=await this.getSession(t);if(!o)return;let i=Ne(),a=n.endedAt??i,l=n.note!==void 0?n.note:o.note,u=n.mood!==void 0?n.mood??"":o.mood??"",s=r.map(({log:d,draft:c})=>this.completedNoteSteps(d,c,i));await this.db.transaction([...s.flatMap(d=>d.steps),{sql:`UPDATE local_workout_sessions
          SET ended_at = ?, note = ?, mood = ?, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[a,l,u,i,t]},this.queueStep("workout_session",`SELECT ${t}`,o.syncId,"upsert",{syncId:o.syncId,endedAt:a,note:l,mood:u,updatedAt:i},i)]);for(let d of s)d.apply()}async updateSessionMeta(t,n){let r=await this.getSession(t);r&&await this.db.transaction(this.metaSteps(r,n))}metaSteps(t,n){let r=t.id,o=Ne(),i=n.startedAt??t.startedAt,a=n.endedAt!==void 0?n.endedAt:t.endedAt,l=n.note!==void 0?n.note:t.note,u=n.mood!==void 0?n.mood??"":t.mood??"";return[{sql:`UPDATE local_workout_sessions
          SET started_at = ?, ended_at = ?, note = ?, mood = ?, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[i,a,l,u,o,r]},this.queueStep("workout_session",`SELECT ${r}`,t.syncId,"upsert",{syncId:t.syncId,startedAt:i,endedAt:a,note:l,mood:u,updatedAt:o},o)]}async deleteSession(t){let n=await this.getSession(t);if(!n)return;let r=await this.getLogsForSession(t),o=Ne(),i=[{sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ?",args:[t]},{sql:"DELETE FROM local_workout_logs WHERE session_id = ?",args:[t]},{sql:"DELETE FROM local_workout_sessions WHERE id = ?",args:[t]}];for(let a of r)a.syncId&&i.push(this.queueStep("workout_log",`SELECT ${a.id}`,a.syncId,"delete",{syncId:a.syncId,deleted:!0,updatedAt:o},o));i.push(this.queueStep("workout_session",`SELECT ${t}`,n.syncId,"delete",{syncId:n.syncId,deleted:!0,updatedAt:o},o)),await this.db.transaction(i)}async listSessionsInRange(t,n){return(await this.db.fetchAll(`SELECT * FROM local_workout_sessions
       WHERE started_at >= ? AND started_at <= ?
       ORDER BY started_at ASC, id ASC`,[t,n])).map($o)}async listSessionsForDate(t){let[n,r,o]=t.split("-").map(Number),i=Math.floor(new Date(n,r-1,o,0,0,0,0).getTime()/1e3),a=Math.floor(new Date(n,r-1,o,23,59,59,999).getTime()/1e3),l=await this.listSessionsInRange(i,a),u=[];for(let s of l){if(tn(s.startedAt)!==t)continue;let d=await this.getLogsForSession(s.id),c=await this.getDraftsForSession(s.id);u.push({session:s,logs:d,drafts:c})}return u}async listAllSessionsWithLogs(){let n=(await this.db.fetchAll("SELECT * FROM local_workout_sessions ORDER BY started_at DESC, id DESC")).map($o),r=[];for(let o of n){let i=await this.getLogsForSession(o.id),a=await this.getDraftsForSession(o.id);r.push({session:o,logs:i,drafts:a})}return r}async getStats(t,n){let r=await this.listSessionsInRange(t,n),o=await this.db.fetchAll("SELECT * FROM local_workout_logs WHERE created_at >= ? AND created_at <= ?",[t,n]);return Pl(r,o.map($i))}async getMonthRecords(t,n){let r=new Date(t,n-1,1).getTime()/1e3,o=new Date(t,n,1).getTime()/1e3-1;return this.getDailyRecords(r,o)}async latestMood(t){let n=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),r=await this.db.fetchOne(`SELECT mood FROM local_workout_sessions s WHERE started_at < ?
       AND mood IN (${Ur.map(()=>"?").join(",")})
       AND (ended_at IS NULL OR EXISTS (SELECT 1 FROM local_workout_logs WHERE session_id=s.id))
       ORDER BY started_at DESC, id DESC LIMIT 1`,[n.getTime()/1e3,...Ur]);return Zo(r?.mood)}async getDailyRecords(t,n){let r=await this.db.fetchAll(`SELECT s.started_at AS startedAt, s.ended_at AS endedAt, s.mood, s.note,
              COALESCE(NULLIF(TRIM(s.day_name_snapshot), ''), d.name, '') AS dayName,
              COUNT(l.id) - COUNT(CASE WHEN l.record_mode='free' THEN 1 END) AS sets,
              COUNT(CASE WHEN l.record_mode='free' THEN 1 END) AS free,
              TOTAL(CASE WHEN l.record_mode='free' THEN 0 ELSE l.weight*l.reps END) AS volume
       FROM local_workout_sessions s
       LEFT JOIN local_training_days d ON d.id=s.day_id
       LEFT JOIN local_workout_logs l ON l.session_id=s.id
       WHERE s.started_at BETWEEN ? AND ?
       GROUP BY s.id ORDER BY s.started_at, s.id`,[t,n]);return Dl(r)}async getProfileSummary(t,n=1){return Bl(await this.getDailyRecords(0,t+86400),t,n)}async listPendingSyncEvents(t=50){return this.db.fetchAll("SELECT * FROM local_sync_queue WHERE status = 'pending' ORDER BY id ASC LIMIT ?",[t])}async countPendingSyncEvents(){let t=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_sync_queue WHERE status = 'pending'");return Number(t?.cnt??0)}async markSyncEventsSynced(t,n){if(t.length===0)return;let r=Ne(),o=t.map(i=>({sql:`UPDATE local_sync_queue
        SET status = 'synced', server_seq = COALESCE(?, server_seq), updated_at = ?
        WHERE event_id = ?`,args:[n??null,r,i]}));await this.db.transaction(o)}async hasAnyVisibleData(){let t=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_routines WHERE deleted = 0"),n=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_workout_sessions"),r=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_workout_logs");return Number(t?.cnt??0)>0||Number(n?.cnt??0)>0||Number(r?.cnt??0)>0}};var ea={zh:{appName:"有思",tabHome:"首页",tabPlan:"训练计划",tabExercises:"动作库",tabProfile:"我的",commonCancel:"取消",commonDelete:"删除",commonEdit:"编辑",commonSave:"保存",commonAdd:"添加",commonRestore:"恢复",commonUnknownError:"未知错误",language:"语言",languageSystem:"跟随系统",aboutYours:"关于有思（Yours）",planTitle:"训练计划",planCreate:"新建",planNewName:"新训练计划",planActive:"使用中",planArchived:"已归档",planArchive:"归档",planRestoreActive:"恢复使用",planNoActive:"还没有训练计划。",planNoArchived:"还没有已归档的训练计划。",planCount:"共 {count} 个计划 · 本地优先",planDeleteTitle:"删除训练计划",planDeleteMessage:"确定要删除「{name}」吗？此操作会先在本地生效，并进入待同步队列。",planLocalSaveFailed:"本地训练计划保存失败：{error}",planDaySelection:"训练日选择",planSummary:"{weeks} 周 · 每周 {days} 天",planScheduledDays:"{summary} · 已编排 {count} 个训练日",planWeek:"第 {week} 周",planMarkWeekComplete:"标记为已完成",planUnmarkWeekComplete:"取消完成标记",planNoActions:"当天未安排动作，点击添加",planRestoreArchivedTitle:"恢复使用这份计划？",planRestoreArchivedMessage:"已归档计划需要先恢复为使用中，才能开始训练。",planDatabaseInitFailed:"本地训练数据库初始化失败：{error}",planEditTitle:"编辑训练计划",planName:"计划名称",planCycle:"训练周期",planWeeksSuffix:" 周  (1–12)",planDaysPerWeek:"每周训练日",planDaysSuffix:" 天  (1–7)",planArrangement:"动作安排",planDayTitle:"第 {week} 周 · D{day}",planDayName:"训练日名称",planAddExercise:"添加动作",planActionList:"动作列表 ({count})",planNoExerciseHint:"还没有动作。点击「添加动作」从动作库选择。",planRemove:"移除",planSetSuffix:"组",planRepSuffix:"次",planRest:"休息",planDuration:"持续时间",planWeight:"重量",planNoteHint:"备注：例如 RIR 2；次数范围 6-8；动作节奏慢下放",planAddFromLibrary:"从动作库添加",planSelectedCount:"已选 {count}",planSearchLibrary:"搜索本地动作库",planNoMatchingExercise:"没有找到匹配动作。可以先到动作库页面添加。",planAdded:"已添加",workoutEndTitle:"结束训练？",workoutEndIncomplete:"已记录的训练数据会保留。你可以补充本次训练备注。",workoutEndEmpty:"当前训练还没有保存任何组记录。确认后会直接关闭训练模式。",workoutPostNote:"练后备注",workoutPostNoteHint:"例如：肩部不适，放弃侧平举",workoutEnd:"结束训练",workoutTimer:"训练计时",workoutSummary:"训练总结",workoutElapsed:"用时",workoutRestSeconds:"休息时间 s",workoutRest:"休息时间",workoutWeight:"重量",workoutUnitKg:"kg",workoutUnitSeconds:"s",workoutUndoSet:"撤销当前组记录",workoutComplete:"训练完成",workoutFinishSave:"结束并保存训练",workoutNote:"备注",workoutTrainingNote:"训练备注",workoutSavedBackup:"训练已保存，并已自动备份：{name}",workoutSavedBackupFailed:"训练已保存，但自动备份失败：{error}",workoutSetUndone:"已撤销当前组记录",workoutTimerStartFailed:"训练计时启动失败：{error}",workoutNoActions:"这个训练计划还没有可执行动作。请先编辑计划并补充动作。",workoutUndoLastReturnLog:"撤销最后一组，返回记录页",homeMonthTitle:"{year}年{month}月",homeWeekdays:"一,二,三,四,五,六,日",homeIncomplete:"未完成",homeDefaultRecordName:"训练记录",homeDefaultIncompleteRecordName:"未完成训练",moodGreat:"状态好",moodGood:"正好",moodMeh:"一般",moodTired:"累",moodSore:"不舒服",homeToday:"今天",homeRest:"休息",homeInProgress:"进行中",homeMetricSetsUnit:"组",homeMetricItemsUnit:"项",homeMetricMinutesUnit:"分钟",homeDateMonthDayWeekday:"{month}月{day}日 周{weekday}",homeMoodSemantics:"感受：{mood}",homeTrainedSemantics:"已训练",homeSelectedSemantics:"已选中",homeRecordUpdated:"训练记录已更新",homeSaveFailed:"保存失败：{error}",homeDeleteSessionTitle:"删除本次训练记录？",homeDeleteSessionMessage:"将删除 {time} 的训练记录及其 {count} 组数据。这个操作会进入服务器同步队列。",homeSessionDeleted:"本次训练记录已删除",homeDeleteFailed:"删除失败：{error}",homeWorkoutRecordTitle:"{month}月{day}日训练记录",homeSaving:"保存中...",homeNoSetRecords:"当天还没有可查看的训练组记录。",homeRecordCount:"{count} 组记录",homeStartedAt:"{time} 开始",homeSets:"组数",homeReps:"次数",homeWeightKg:"重量 kg",homeDashboardSettings:"仪表盘设置",homeCalendar:"日历",commonDone:"完成",sharePosterCreate:"生成海报",sharePosterSaving:"正在保存",sharePosterSaveFailed:"保存失败：{error}",sharePosterRenderFailed:"无法生成训练海报图片。",sharePosterPhotoFailed:"选择照片失败：{error}",sharePosterWorkoutName:"训练名称",sharePosterDate:"日期",sharePosterDuration:"总用时",sharePosterExerciseCount:"动作数",sharePosterSetCount:"总组数",sharePosterTotalVolume:"总容量",sharePosterNote:"训练备注",sharePosterBrand:"有思标识",sharePosterBrandPill:"有思",sharePosterExercisesUnit:"动作",sharePosterChangePhoto:"换一张",sharePosterSaveShort:"保存",sharePosterDateLabel:"{year}年{month}月{day}日 周{weekday}",sharePosterMoveTopLeft:"移到左上",sharePosterMoveTopRight:"移到右上",sharePosterMoveBottomLeft:"移到左下",sharePosterMoveBottomRight:"移到右下",sharePosterFreeRecord:"自由",sharePosterBackSemantics:"关闭分享海报",sharePosterSaveSemantics:"保存到照片",sharePosterSavedSemantics:"已保存到照片",sharePosterSaveNeedPhoto:"请先选择背景照片",sharePosterPosterIndex:"{label}海报（{index}/{total}）",sharePosterKindDate:"日历",sharePosterKindMood:"心情",sharePosterKindPhoto:"照片",sharePosterHideElement:"从海报中隐藏",sharePosterRestoreElement:"放回{label}",exerciseLibrary:"动作库",profileTitle:"我的",dataManagement:"数据管理",profileBackupPlaintextWarning:"备份文件包含训练数据，请妥善保存，不要公开分享。",profileICloudSignedOut:"当前设备未登录 iCloud，或 iCloud Drive 未启用。",profileICloudContainerUnavailable:"当前设备没有可用的 iCloud 数据目录。请检查 iCloud Drive 与 App ID 配置。",profileICloudUnsupported:"当前平台不支持 iCloud Drive。",profileICloudUnknown:"iCloud Drive 状态未知。",profileCheckUpdates:"检查更新",serverSync:"服务器同步",notCategorized:"未分类",all:"全部",exerciseAdd:"添加动作",exerciseEmpty:"本地动作库还没有动作。点击右上角「添加」先建立你的精选动作。",exerciseName:"名称",exerciseDescription:"介绍",profileVaultExportSummary:"Yours Vault 已导出：{plans} 个计划、{workouts} 份记录、{exercises} 个动作。",profileVaultExportAndroidSummary:"Yours Vault 已导出：{plans} 个计划、{workouts} 份记录、{exercises} 个动作。公共 Documents 会在后台同步。",profileVaultExportFailed:"Yours Vault 导出失败：{error}",profileVaultImportSummary:"已从 inbox 导入 {plans} 个计划、{exercises} 个动作{skipped}。",profileSkippedFiles:"，跳过 {count} 个文件",profileVaultImportFailed:"Yours Vault 导入失败：{error}",profileVaultImportArchiveFailed:"{count} 个已导入文件未能归档，可能会再次显示",profileVaultImportNoFiles:"未在 {sources} 找到可导入的 inbox 文件。",profileVaultImportSourcesUnavailable:"无法访问：{sources}。",profileBackupCreated:"备份包已创建：{name}",profileBackupShareTimedOut:"备份已创建；请确认所选位置已有文件。",profileBackupFailed:"备份失败：{error}",profileBackupExportedICloud:"备份包已导出到 iCloud Drive：{name}",profileICloudExportFailed:"iCloud Drive 导出失败：{error}",profileServerAddressSaved:"服务器备份地址已保存。",profileServerAddressCleared:"已清空服务器备份地址。",profileConfigureServerFirst:"请先配置服务器备份地址。",profileServerSyncFailed:"服务器同步失败：{error}",profileServerSyncComplete:"服务器同步完成。",profileServerAlreadyLatest:"已是最新，并刷新服务器快照。",profileServerSyncSummary:"已上传 {uploaded} 条变化，拉取 {downloaded} 条服务器事件，应用 {applied} 条。",profileNormalSyncFailedMessage:`普通同步失败：{error}

可以尝试从服务器备份恢复本机。恢复前会自动创建本地安全快照。`,profileRestoreComplete:"恢复完成",profileDatabasePreparing:"数据库刚刚完成恢复，连接正在重新准备。请稍后重试。",profileServerReturnedHtml:"服务器返回了网页页面，请检查地址是否为 Yours 备份服务器。",profileTargetServer:"目标服务器",planRecordModeStandard:"标准记录",planRecordModeFree:"自由记录",workoutRecordMode:"记录方式",workoutReplaceExercise:"替换本次动作",workoutChooseExercise:"选择",workoutExerciseReplaced:"已将「{from}」替换为「{to}」",workoutCompleteFreeRecord:"完成本项",workoutUndoFreeRecord:"撤销本项记录",workoutActivityElapsed:"本项用时",workoutSavedLocal:"训练已保存到本地。",workoutCompletedMixedSummary:"完成 {exercises} 个动作 · {sets} 组 · {freeRecords} 个自由项目",homeActivityRecordCount:"{count} 个活动记录",settingsTitle:"设置",appearanceTitle:"外观",themeLight:"浅色",themeDark:"深色",errorBackupMissing:"备份包不存在。",errorBackupEmpty:"服务器返回的备份包为空。",errorInvalidBackup:"所选文件不是有效的有思备份包。",errorBackupManifestMissing:"备份包缺少 manifest.json，无法确认格式。",errorBackupDatabaseMissing:"备份包缺少必要数据库文件。",errorInvalidServerAddress:"服务器地址格式不正确，请使用 https://example.com 这样的格式。",errorServerTimeout:"网络超时。请检查服务器地址、HTTPS 和当前网络。",errorServerTls:"HTTPS 握手失败。请检查服务器域名、证书和当前网络。",errorServerUnreachable:"无法连接服务器。请检查地址、端口、HTTPS 和反向代理配置。",errorServerInterrupted:"网络请求被中断。请检查服务器地址和当前网络。",errorInvalidServerResponse:"服务器返回格式不正确。请确认地址指向有思自托管同步服务。",errorInvalidServerEvents:"服务器事件接口返回格式不正确。",errorInvalidServerStatus:"服务器状态接口返回格式不正确。",errorNoServerBackup:"没有找到可恢复的备份包。",errorServerOutdated:"自托管同步服务版本过旧。当前协议 v{current}，需要 v{required}。",errorUnappliedServerChanges:"有 {count} 条服务器变化暂时无法应用，建议从服务器备份恢复本机。",errorWorkoutEmptySessionActionRequired:"请先添加动作",backupShareTitle:"导出有思备份包",backupShareSubject:"有思备份包",backupShareText:"这是有思备份包。你可以将它保存到 iCloud Drive、文件 App 或其他位置，需要时再从文件恢复。",yoursVaultName:"Yours Vault",privacyPolicy:"隐私政策",privacyConsentTitle:"有思（Yours）隐私政策",privacyConsentMessage:"有思采用本地优先的数据策略。训练数据默认保存在你的设备上。",privacyPolicyUpdatedAt:"更新日期：2026-07-11",privacyPolicyDataTitle:"我们处理哪些信息",privacyPolicyDataBody:`有思默认不要求注册账号，也不主动收集姓名、手机号、邮箱、定位或通讯录。

你在应用中填写的训练计划、动作、训练记录、重量、次数、时长和备注，仅用于提供训练记录与统计功能。`,privacyPolicyStorageTitle:"训练数据保存在哪里",privacyPolicyStorageBody:`训练计划、动作、训练记录和应用设置默认保存在应用本地存储中。

本机备份包同样保存在应用的本地目录中。你主动执行恢复时，可以通过系统文件选择器读取已有的有思备份包。`,privacyPolicySyncTitle:"网络与同步",privacyPolicySyncBody:`有思不提供或运营用于接收、存储训练数据的服务器，也不会将训练数据发送给有思。

只有在你主动配置并使用自托管同步服务器时，应用才会通过网络向该服务器上传或下载训练数据、同步事件和备份快照。服务器地址、访问令牌及服务器中的数据由你或服务器管理者负责保管。`,privacyPolicyPhotosTitle:"照片权限与分享海报",privacyPolicyPhotosBody:"只有在你主动保存训练分享海报时，有思才会请求系统照片写入权限。应用不会读取你的照片库，也不会在后台上传海报。",privacyPolicyBackupTitle:"数据备份与恢复",privacyPolicyBackupBody:"备份文件可能包含训练计划、动作、记录和备注。恢复前，应用会在本地创建安全快照，以降低误操作造成的数据损失风险。请妥善保管备份文件和自托管服务器凭据。",privacyPolicyDeletionTitle:"数据删除",privacyPolicyDeletionBody:`你可以通过以下方式删除有思中的数据：

• 在应用内删除训练计划、训练记录或自定义动作。
• 卸载有思应用，删除该应用保存在设备本地的数据。
• 删除应用本地目录或其他位置中由你保管的备份文件。

第三方位置中的备份，需要到对应位置删除。`,privacyPolicyChildrenTitle:"儿童隐私",privacyPolicyChildrenBody:"未成年人请在监护人指导下使用训练功能。",privacyPolicyThirdPartyTitle:"第三方服务",privacyPolicyThirdPartyBody:"App Store、AppGallery、GitHub Releases、Cloudflare 等分发或托管平台会按照各自的隐私政策处理访问、下载或必要的服务日志。有思无法控制这些平台独立进行的处理。",privacyPolicyContactTitle:"联系我们",privacyPolicyContactBody:"如对本政策或个人信息处理有疑问，请发送邮件至 mail@yours-app.uk。",privacyPolicyUpdatesTitle:"政策更新",privacyPolicyUpdatesBody:"当功能或数据处理方式发生变化时，我们会更新本政策及更新日期。需要重新取得同意时，应用会再次展示隐私政策确认页。",privacyConsentAgree:"同意并继续",privacyConsentDecline:"不同意并退出",privacyInitializationFailed:"应用初始化失败，请重试。",commonRetry:"重试",workoutRestSkipShort:"跳过",workoutLessRest15:"少休息 15 秒",workoutMoreRest15:"多休息 15 秒",workoutRestDoneToast:"休息结束，该做下一组了",workoutRestBubble:"休息 {time}",workoutRestBubbleOver:"该练了",workoutCompleteSetAction:"完成第 {set} 组",workoutUpdateSetAction:"更新第 {set} 组",workoutSetUpdated:"第 {set} 组已更新",workoutSetOfTotal:"/ {total} 组",workoutScrubberTip:"{exercise} · 第 {set} 组",workoutScrubberSemantic:"组别进度滑块",workoutEditRest:"调整组间休息",workoutEditNote:"编辑备注",workoutAddNote:"添加备注",workoutUnitReps:"次",profileCompanionPrefix:"有思陪你记录了",profileDaysUnit:"天",profileSinceDate:"从 {date} 开始",profileVolumeTitle:"训练量",profileRangeDay:"日",profileRangeWeek:"周",profileRangeMonth:"月",profileRangeYear:"年",navMainTabsLabel:"主导航",profileVolumeRangeLabel:"时间范围",profileSkillsTitle:"有思技能",profileBackedUpAt:"{time} 已备份",settingsAppearanceSystem:"系统",aboutVersionLine:"版本 {version} · 开源 · 本地优先",aboutOpenSourceLocal:"开源 · 本地优先",aboutWebsiteTitle:"官网",aboutGithubTitle:"GitHub",aboutUpdateChecking:"检查中",aboutUpdateLatest:"已是最新",aboutUpdateNewVersion:"有新版本 {version}",aboutUpdateFailed:"检查失败",aboutLinkOpenFailed:"打不开",exerciseSearchOrCreateHint:"搜索或新建",exerciseCreateInline:"新建「{name}」",exerciseUncategorized:"未分类",exerciseHoldToDelete:"按住删除",exerciseDeleteDialogTitle:"删除动作",exerciseDeleteDialogMessage:"确定要删除「{name}」吗？",exerciseBodyPartHint:"部位",exerciseEquipmentHint:"器械",exerciseOptionalLabel:"可选",exerciseDescriptionPlaceholder:"简短说明，比如动作要点",exerciseNamePlaceholder:"动作名称",exerciseAddCustomChip:"其他",dataLastBackupLabel:"上次备份",dataNoBackupYet:"还没有备份",dataBackupAndShare:"备份并分享",dataCreateBackupOnly:"创建备份",dataSaveToICloud:"存到 iCloud",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud 未登录",dataICloudUnavailable:"iCloud 不可用",dataBackupPlaintextNote:"备份文件没有加密，别公开分享。",dataBackupAndroidPlaintextNote:"备份文件没有加密，别公开分享。可在 Documents/有思/backups 中查看。",dataRestoreFromBackup:"从备份恢复",dataVaultExportedAt:"{time} 导出",dataVaultNotExported:"尚未导出",dataVaultExportBtn:"导出",dataVaultImportBtn:"导入 inbox",dataServerUnconfigured:"未设置",dataServerPendingCount:"条待同步",dataServerAllSynced:"全部已同步",dataServerSyncNow:"立即同步",dataServerSettingsTooltip:"服务器设置",dataServerLatestSnapshot:"最近快照 {time}",dataServerNoSnapshot:"服务器上还没有快照",restoreSourceTitle:"从哪里恢复",restoreSourceFile:"文件",restoreSourceFileSub:"选一个有思备份",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"最近一份 {time}",restoreSourceICloudPick:"选一个 iCloud 里的备份",restoreConfirmTitle:"恢复这一份？",restoreDefaultLabel:"有思备份",restoreServerSnapshotLabel:"服务器快照",restoreConfirmWarn:"本机现在的数据会被它替换。替换之前，会先自动另存一份。",restoreHoldAction:"按住恢复",restoreInProgress:"正在恢复…",restoreDoneTitle:"已恢复",restoreDoneSafety:"原来的数据另存为「{name}」",restoreDoneOk:"好",serverFieldUrl:"地址",serverFieldApiKey:"API 密钥",serverFieldOptional:"可以不填",serverFieldApiKeyHint:"留空就不发送",serverTestBtn:"测试连接",serverTestAvailable:"可用 · {count} 条记录",serverTestFailed:"连不上",serverCopyDiagnostics:"复制诊断",serverCopied:"已复制",serverClearBtn:"清空",serverShowKeyTooltip:"显示密钥",serverHideKeyTooltip:"隐藏密钥",skillsTitle:"有思技能",skillsLead:"让 AI 分析训练记录、编排计划或补充动作。",skillsSec1Sub:"能做什么",skillsSec2Sub:"怎么用",skillsCap1Title:"制定计划",skillsCap1Desc:"把目标、时间和器械，变成一份能直接导入的训练计划。",skillsCap2Title:"调整计划",skillsCap2Desc:"改现有的计划，练过的记录一条不动。",skillsCap3Title:"扩展动作库",skillsCap3Desc:"计划里用到、库里没有的动作，顺手补上。",skillsCap4Title:"分析训练记录",skillsCap4Desc:"读你导出的记录，力量组和跑步、拉伸分开算。",skillsCap5Title:"排下一个周期",skillsCap5Desc:"照着你实际练过的样子，安排接下来几周。",skillsFineNote:"它只往 inbox/ 里放文件，导入前会先自己检查一遍。导不导入，由你在有思里决定。",skillsStep1Title:"安装",skillsStep1DescPrefix:"将 ",skillsStep1DescSuffix:" 文件夹放入 AI 工具的技能目录。",skillsStep1Action:"复制链接",skillsStep1Status:"链接已复制",skillsStep2Title:"训练数据",skillsStep2Desc:"把训练数据导出到 Vault。",skillsStep2Action:"导出",skillsStep2Status:"{when} 导出",skillsStep3Title:"发给 AI 的提示词",skillsStep3Desc:"把这句话发给它，后半句可以改。",skillsStep3Action:"复制",skillsStep3Status:"已复制",skillsStep4Title:"AI 生成的内容",skillsStep4Desc:"确认后再从 inbox/ 导入。",skillsStep4Action:"导入",skillsPromptPrefix:"用 ",skillsPromptMiddle:" 读取我从 Scripting 导出的 Yours Vault。",skillsPromptEnd:"。",skillsPresetCycle:"排周期",skillsPresetLib:"补动作",skillsPresetBench:"看卧推",skillsPresetCycleText:"根据我最近 8 周的记录，安排下一个 4 周周期，每周练 4 天",skillsPresetLibText:"把我健身房能做的动作补进动作库：史密斯机、龙门架、哑铃到 30 kg",skillsPresetBenchText:"看看我近三个月的杠铃卧推是不是停滞了，下个月怎么调",skillsJustNow:"刚刚",aboutBrandTitle:"有思 Yours"},en:{appName:"Yours",tabHome:"Home",tabPlan:"Plans",tabExercises:"Exercises",tabProfile:"Profile",commonCancel:"Cancel",commonDelete:"Delete",commonEdit:"Edit",commonSave:"Save",commonAdd:"Add",commonRestore:"Restore",commonUnknownError:"Unknown error",language:"Language",languageSystem:"System",aboutYours:"About Yours",planTitle:"Training Plans",planCreate:"New",planNewName:"New Training Plan",planActive:"Active",planArchived:"Archived",planArchive:"Archive",planRestoreActive:"Restore",planNoActive:"No training plans yet.",planNoArchived:"No archived training plans.",planCount:"{count} plans · Local first",planDeleteTitle:"Delete Training Plan",planDeleteMessage:"Delete “{name}”? This change takes effect locally first and will be added to the sync queue.",planLocalSaveFailed:"Could not save the local training plan: {error}",planDaySelection:"Choose Training Day",planSummary:"{weeks} weeks · {days} days per week",planScheduledDays:"{summary} · {count} scheduled days",planWeek:"Week {week}",planMarkWeekComplete:"Mark as complete",planUnmarkWeekComplete:"Remove completion mark",planNoActions:"No exercises scheduled. Tap to add.",planRestoreArchivedTitle:"Restore this plan?",planRestoreArchivedMessage:"An archived plan must be restored before you can start a workout.",planDatabaseInitFailed:"Could not initialize the local training database: {error}",planEditTitle:"Edit Training Plan",planName:"Plan Name",planCycle:"Training Cycle",planWeeksSuffix:" weeks  (1–12)",planDaysPerWeek:"Days per Week",planDaysSuffix:" days  (1–7)",planArrangement:"Exercise Schedule",planDayTitle:"Week {week} · D{day}",planDayName:"Training Day Name",planAddExercise:"Add Exercise",planActionList:"Exercises ({count})",planNoExerciseHint:"No exercises yet. Tap Add Exercise to choose from the library.",planRemove:"Remove",planSetSuffix:"sets",planRepSuffix:"reps",planRest:"Rest",planDuration:"Duration",planWeight:"Weight",planNoteHint:"Note, such as RIR 2, 6–8 reps, or slow eccentric",planAddFromLibrary:"Add from Exercise Library",planSelectedCount:"{count} selected",planSearchLibrary:"Search local exercise library",planNoMatchingExercise:"No matching exercises. Add one in the Exercise Library first.",planAdded:"Added",workoutEndTitle:"End workout?",workoutEndIncomplete:"Saved workout data will be kept. You can add a note for this session.",workoutEndEmpty:"No sets have been saved. Confirm to close workout mode.",workoutPostNote:"Post-workout note",workoutPostNoteHint:"For example: shoulder discomfort, skipped lateral raises",workoutEnd:"End Workout",workoutTimer:"Workout Timer",workoutSummary:"Workout Summary",workoutElapsed:"Time",workoutRestSeconds:"Rest s",workoutRest:"Rest",workoutWeight:"Weight",workoutUnitKg:"kg",workoutUnitSeconds:"s",workoutUndoSet:"Undo Current Set",workoutComplete:"Workout Complete",workoutFinishSave:"End and Save Workout",workoutNote:"Note",workoutTrainingNote:"Workout Note",workoutSavedBackup:"Workout saved and backed up automatically: {name}",workoutSavedBackupFailed:"Workout saved, but automatic backup failed: {error}",workoutSetUndone:"Current set record undone",workoutTimerStartFailed:"Workout timer failed to start: {error}",workoutNoActions:"This training plan has no exercises yet. Edit the plan and add exercises first.",workoutUndoLastReturnLog:"Undo last set and return to logging",homeMonthTitle:"{month}/{year}",homeWeekdays:"Mon,Tue,Wed,Thu,Fri,Sat,Sun",homeIncomplete:"Incomplete",homeDefaultRecordName:"Workout Record",homeDefaultIncompleteRecordName:"Incomplete Workout",moodGreat:"Great",moodGood:"Good",moodMeh:"Okay",moodTired:"Tired",moodSore:"Sore",homeToday:"Today",homeRest:"Rest",homeInProgress:"In progress",homeMetricSetsUnit:"sets",homeMetricItemsUnit:"items",homeMetricMinutesUnit:"min",homeDateMonthDayWeekday:"{month}/{day} · {weekday}",homeMoodSemantics:"Mood: {mood}",homeTrainedSemantics:"Trained",homeSelectedSemantics:"Selected",homeRecordUpdated:"Workout record updated",homeSaveFailed:"Could not save: {error}",homeDeleteSessionTitle:"Delete this workout record?",homeDeleteSessionMessage:"Delete the workout record at {time} and its {count} sets? This change will be added to the server sync queue.",homeSessionDeleted:"Workout record deleted",homeDeleteFailed:"Could not delete: {error}",homeWorkoutRecordTitle:"Workout Records · {month}/{day}",homeSaving:"Saving...",homeNoSetRecords:"No workout sets are available for this day.",homeRecordCount:"{count} set records",homeStartedAt:"Started at {time}",homeSets:"Sets",homeReps:"Reps",homeWeightKg:"Weight kg",homeDashboardSettings:"Dashboard Settings",homeCalendar:"Calendar",commonDone:"Done",sharePosterCreate:"Create Poster",sharePosterSaving:"Saving",sharePosterSaveFailed:"Save failed: {error}",sharePosterRenderFailed:"Could not render the workout poster.",sharePosterPhotoFailed:"Could not choose photo: {error}",sharePosterWorkoutName:"Workout Name",sharePosterDate:"Date",sharePosterDuration:"Duration",sharePosterExerciseCount:"Exercises",sharePosterSetCount:"Sets",sharePosterTotalVolume:"Volume",sharePosterNote:"Training Note",sharePosterBrand:"Yours Mark",sharePosterBrandPill:"Yours",sharePosterExercisesUnit:"ex",sharePosterChangePhoto:"Change",sharePosterSaveShort:"Save",sharePosterDateLabel:"{weekday}, {month}/{day}/{year}",sharePosterMoveTopLeft:"Move to top-left",sharePosterMoveTopRight:"Move to top-right",sharePosterMoveBottomLeft:"Move to bottom-left",sharePosterMoveBottomRight:"Move to bottom-right",sharePosterFreeRecord:"Free",sharePosterBackSemantics:"Close share poster",sharePosterSaveSemantics:"Save to Photos",sharePosterSavedSemantics:"Saved to Photos",sharePosterSaveNeedPhoto:"Choose a photo first",sharePosterPosterIndex:"{label} poster ({index} of {total})",sharePosterKindDate:"Calendar",sharePosterKindMood:"Mood",sharePosterKindPhoto:"Photo",sharePosterHideElement:"Hide element",sharePosterRestoreElement:"Restore {label}",exerciseLibrary:"Exercise Library",profileTitle:"Profile",dataManagement:"Data Management",profileBackupPlaintextWarning:"Backup files contain training data. Store them carefully and do not share them publicly.",profileICloudSignedOut:"This device is not signed in to iCloud, or iCloud Drive is disabled.",profileICloudContainerUnavailable:"No iCloud data directory is available. Check iCloud Drive and the App ID configuration.",profileICloudUnsupported:"iCloud Drive is not supported on this platform.",profileICloudUnknown:"iCloud Drive status is unknown.",profileCheckUpdates:"Check for Updates",serverSync:"Server Sync",notCategorized:"Uncategorized",all:"All",exerciseAdd:"Add Exercise",exerciseEmpty:"Your local exercise library is empty. Tap Add to create an exercise.",exerciseName:"Name",exerciseDescription:"Description",profileVaultExportSummary:"Yours Vault exported: {plans} plans, {workouts} workout records, {exercises} exercises.",profileVaultExportAndroidSummary:"Yours Vault exported: {plans} plans, {workouts} workout records, {exercises} exercises. Public Documents will sync in the background.",profileVaultExportFailed:"Yours Vault export failed: {error}",profileVaultImportSummary:"Imported {plans} plans and {exercises} exercises from inbox{skipped}.",profileSkippedFiles:", skipped {count} files",profileVaultImportFailed:"Yours Vault import failed: {error}",profileVaultImportArchiveFailed:"{count} imported files could not be archived and may appear again",profileVaultImportNoFiles:"No importable inbox files were found in {sources}.",profileVaultImportSourcesUnavailable:"Unavailable: {sources}.",profileBackupCreated:"Backup package created: {name}",profileBackupShareTimedOut:"Backup created; please confirm the file exists in the selected location.",profileBackupFailed:"Backup failed: {error}",profileBackupExportedICloud:"Backup exported to iCloud Drive: {name}",profileICloudExportFailed:"iCloud Drive export failed: {error}",profileServerAddressSaved:"Server backup address saved.",profileServerAddressCleared:"Server backup address cleared.",profileConfigureServerFirst:"Configure the server backup address first.",profileServerSyncFailed:"Server sync failed: {error}",profileServerSyncComplete:"Server sync complete.",profileServerAlreadyLatest:"Already up to date. Server snapshot refreshed.",profileServerSyncSummary:"Uploaded {uploaded} changes, pulled {downloaded} server events, and applied {applied} events.",profileNormalSyncFailedMessage:`Normal sync failed: {error}

You can try restoring this device from the server backup. Yours will create a local safety snapshot first.`,profileRestoreComplete:"Restore complete",profileDatabasePreparing:"The database was just restored and is preparing its connection. Try again shortly.",profileServerReturnedHtml:"The server returned a web page. Check that the address points to the Yours backup server.",profileTargetServer:"target server",planRecordModeStandard:"Standard",planRecordModeFree:"Free",workoutRecordMode:"Record Mode",workoutReplaceExercise:"Replace This Exercise",workoutChooseExercise:"Choose",workoutExerciseReplaced:"Replaced {from} with {to}",workoutCompleteFreeRecord:"Complete Item",workoutUndoFreeRecord:"Undo Item Record",workoutActivityElapsed:"Item Time",workoutSavedLocal:"Workout saved locally.",workoutCompletedMixedSummary:"Completed {exercises} exercises · {sets} sets · {freeRecords} free items",homeActivityRecordCount:"{count} activity records",settingsTitle:"Settings",appearanceTitle:"Appearance",themeLight:"Light",themeDark:"Dark",errorBackupMissing:"The backup package does not exist.",errorBackupEmpty:"The server returned an empty backup package.",errorInvalidBackup:"The selected file is not a valid Yours backup package.",errorBackupManifestMissing:"The backup package is missing manifest.json, so its format cannot be verified.",errorBackupDatabaseMissing:"The backup package is missing required database files.",errorInvalidServerAddress:"The server address is invalid. Use a format such as https://example.com.",errorServerTimeout:"The network request timed out. Check the server address, HTTPS, and current network.",errorServerTls:"The HTTPS handshake failed. Check the domain, certificate, and current network.",errorServerUnreachable:"Could not connect to the server. Check the address, port, HTTPS, and reverse proxy.",errorServerInterrupted:"The network request was interrupted. Check the server address and current network.",errorInvalidServerResponse:"The server response is invalid. Confirm the address points to the Yours self-hosted sync service.",errorInvalidServerEvents:"The server events response is invalid.",errorInvalidServerStatus:"The server status response is invalid.",errorNoServerBackup:"No restorable backup package was found.",errorServerOutdated:"The self-hosted sync service is outdated. Current protocol v{current}; required v{required}.",errorUnappliedServerChanges:"{count} server changes could not be applied. Restore this device from the server backup.",errorWorkoutEmptySessionActionRequired:"Add an exercise first",backupShareTitle:"Export Yours Backup",backupShareSubject:"Yours Backup",backupShareText:"This is a Yours backup package. Save it to iCloud Drive, Files, or another location, then restore it from a file when needed.",yoursVaultName:"Yours Vault",privacyPolicy:"Privacy Policy",privacyConsentTitle:"Yours Privacy Policy",privacyConsentMessage:"Yours uses a local-first data strategy. Workout data is stored on your device by default.",privacyPolicyUpdatedAt:"Updated: July 11, 2026",privacyPolicyDataTitle:"Information we process",privacyPolicyDataBody:`Yours does not require an account by default and does not actively collect your name, phone number, email address, location, or contacts.

Workout plans, exercises, workout records, weights, repetitions, durations, and notes that you enter in the app are used only to provide workout logging and statistics.`,privacyPolicyStorageTitle:"Where workout data is stored",privacyPolicyStorageBody:`Workout plans, exercises, workout records, and app settings are stored in the app's local storage by default.

Local backup packages are also stored in the app's local directory. When you choose to restore, the system file picker can read an existing Yours backup package.`,privacyPolicySyncTitle:"Network and sync",privacyPolicySyncBody:`Yours does not provide or operate a server that receives or stores workout data, and it does not send workout data to Yours.

Only when you configure and use a self-hosted sync server will the app upload or download workout data, sync events, and backup snapshots to or from that server. You or the server administrator are responsible for safeguarding the server address, access token, and data on the server.`,privacyPolicyPhotosTitle:"Photo permission and share posters",privacyPolicyPhotosBody:"Yours requests photo write permission only when you choose to save a workout share poster. The app does not read your photo library or upload posters in the background.",privacyPolicyBackupTitle:"Backup and restore",privacyPolicyBackupBody:"Backup files may contain workout plans, exercises, records, and notes. Before restoring, the app creates a local safety snapshot to reduce the risk of data loss from mistakes. Keep backup files and self-hosted server credentials secure.",privacyPolicyDeletionTitle:"Deleting data",privacyPolicyDeletionBody:`You can delete data from Yours in the following ways:

• Delete workout plans, workout records, or custom exercises in the app.
• Uninstall Yours to delete data stored by the app locally on the device.
• Delete backup files that you keep in the app's local directory or elsewhere.

Backups in third-party locations must be deleted from those locations.`,privacyPolicyChildrenTitle:"Children's privacy",privacyPolicyChildrenBody:"Minors should use workout features with guidance from a parent or guardian.",privacyPolicyThirdPartyTitle:"Third-party services",privacyPolicyThirdPartyBody:"Distribution or hosting platforms such as the App Store, AppGallery, GitHub Releases, and Cloudflare process access, download, or necessary service logs under their own privacy policies. Yours does not control processing performed independently by these platforms.",privacyPolicyContactTitle:"Contact us",privacyPolicyContactBody:"For questions about this policy or personal information processing, email mail@yours-app.uk.",privacyPolicyUpdatesTitle:"Policy updates",privacyPolicyUpdatesBody:"When features or data processing change, we will update this policy and its update date. When renewed consent is required, the app will display the Privacy Policy confirmation again.",privacyConsentAgree:"Agree and Continue",privacyConsentDecline:"Decline and Exit",privacyInitializationFailed:"The app could not initialize. Try again.",commonRetry:"Retry",workoutRestSkipShort:"Skip",workoutLessRest15:"15s less rest",workoutMoreRest15:"15s more rest",workoutRestDoneToast:"Rest complete — next set",workoutRestBubble:"Rest {time}",workoutRestBubbleOver:"Ready",workoutCompleteSetAction:"Complete Set {set}",workoutUpdateSetAction:"Update Set {set}",workoutSetUpdated:"Set {set} updated",workoutSetOfTotal:"/ {total}",workoutScrubberTip:"{exercise} · Set {set}",workoutScrubberSemantic:"Set progress scrubber",workoutEditRest:"Edit rest time",workoutEditNote:"Edit note",workoutAddNote:"Add note",workoutUnitReps:"reps",profileCompanionPrefix:"Training with Yours",profileDaysUnit:"days",profileSinceDate:"Since {date}",profileVolumeTitle:"Volume",profileRangeDay:"Day",profileRangeWeek:"Week",profileRangeMonth:"Month",profileRangeYear:"Year",navMainTabsLabel:"Main navigation",profileVolumeRangeLabel:"Time range",profileSkillsTitle:"Yours Skills",profileBackedUpAt:"Backed up {time}",settingsAppearanceSystem:"System",aboutVersionLine:"v{version} · Open source · Local-first",aboutOpenSourceLocal:"Open source · Local-first",aboutWebsiteTitle:"Website",aboutGithubTitle:"GitHub",aboutUpdateChecking:"Checking",aboutUpdateLatest:"Up to date",aboutUpdateNewVersion:"New v{version}",aboutUpdateFailed:"Check failed",aboutLinkOpenFailed:"Can't open",exerciseSearchOrCreateHint:"Search or create",exerciseCreateInline:'Create "{name}"',exerciseUncategorized:"Uncategorized",exerciseHoldToDelete:"Hold to delete",exerciseDeleteDialogTitle:"Delete Exercise",exerciseDeleteDialogMessage:'Delete "{name}"?',exerciseBodyPartHint:"Body part",exerciseEquipmentHint:"Equipment",exerciseOptionalLabel:"Optional",exerciseDescriptionPlaceholder:"Short notes or form cues",exerciseNamePlaceholder:"Exercise name",exerciseAddCustomChip:"Other",dataLastBackupLabel:"Last Backup",dataNoBackupYet:"No backups yet",dataBackupAndShare:"Backup & Share",dataCreateBackupOnly:"Create Backup",dataSaveToICloud:"Save to iCloud",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud signed out",dataICloudUnavailable:"iCloud unavailable",dataBackupPlaintextNote:"Backups aren't encrypted; don't share publicly.",dataBackupAndroidPlaintextNote:"Backups aren't encrypted; don't share publicly. Saved under Documents/有思/backups.",dataRestoreFromBackup:"Restore from Backup",dataVaultExportedAt:"Exported {time}",dataVaultNotExported:"Not exported",dataVaultExportBtn:"Export",dataVaultImportBtn:"Import inbox",dataServerUnconfigured:"Not set",dataServerPendingCount:"pending",dataServerAllSynced:"All synced",dataServerSyncNow:"Sync Now",dataServerSettingsTooltip:"Server settings",dataServerLatestSnapshot:"Latest snapshot {time}",dataServerNoSnapshot:"No snapshot on server yet",restoreSourceTitle:"Restore from",restoreSourceFile:"File",restoreSourceFileSub:"Pick a Yours backup",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"Latest {time}",restoreSourceICloudPick:"Pick a backup in iCloud",restoreConfirmTitle:"Restore this backup?",restoreDefaultLabel:"Yours Backup",restoreServerSnapshotLabel:"Server Snapshot",restoreConfirmWarn:"Current data on this device will be replaced. A safety backup will be saved first.",restoreHoldAction:"Hold to Restore",restoreInProgress:"Restoring…",restoreDoneTitle:"Restored",restoreDoneSafety:'Previous data saved as "{name}"',restoreDoneOk:"Done",serverFieldUrl:"Address",serverFieldApiKey:"API Key",serverFieldOptional:"Optional",serverFieldApiKeyHint:"Leave blank to omit",serverTestBtn:"Test Connection",serverTestAvailable:"Available · {count} events",serverTestFailed:"Can't connect",serverCopyDiagnostics:"Copy Diagnostics",serverCopied:"Copied",serverClearBtn:"Clear",serverShowKeyTooltip:"Show key",serverHideKeyTooltip:"Hide key",skillsTitle:"Yours Skills",skillsLead:"Use AI to review workouts, plan training or add exercises.",skillsSec1Sub:"Capabilities",skillsSec2Sub:"Workflow",skillsCap1Title:"Build a Plan",skillsCap1Desc:"Turn goals, schedule, and equipment into an importable plan.",skillsCap2Title:"Adjust a Plan",skillsCap2Desc:"Modify existing plans without touching logged workouts.",skillsCap3Title:"Expand Library",skillsCap3Desc:"Automatically add missing exercises referenced by a plan.",skillsCap4Title:"Analyze Logs",skillsCap4Desc:"Read exported logs, separating strength sets from cardio and mobility.",skillsCap5Title:"Plan Next Block",skillsCap5Desc:"Schedule the upcoming weeks based on what you actually trained.",skillsFineNote:"It only writes files into inbox/ and validates them first. You always decide whether to import inside Yours.",skillsStep1Title:"Install",skillsStep1DescPrefix:"Place ",skillsStep1DescSuffix:" in your AI tool’s skills folder.",skillsStep1Action:"Copy link",skillsStep1Status:"Link copied",skillsStep2Title:"Training data",skillsStep2Desc:"Export training data to Vault.",skillsStep2Action:"Export",skillsStep2Status:"Exported {when}",skillsStep3Title:"Prompt for AI",skillsStep3Desc:"Send this prompt—edit the second half as you like.",skillsStep3Action:"Copy",skillsStep3Status:"Copied",skillsStep4Title:"AI results",skillsStep4Desc:"Review the files in inbox/ before importing.",skillsStep4Action:"Import",skillsPromptPrefix:"Use ",skillsPromptMiddle:" with my Yours Vault exported from Scripting. ",skillsPromptEnd:".",skillsPresetCycle:"Next cycle",skillsPresetLib:"Add exercises",skillsPresetBench:"Check bench",skillsPresetCycleText:"Based on my last 8 weeks of logs, plan the next 4-week block, 4 days per week",skillsPresetLibText:"Add exercises available at my gym to the library: Smith machine, cable crossover, dumbbells up to 30 kg",skillsPresetBenchText:"Check if my barbell bench press has plateaued over the past 3 months and how to adjust next month",skillsJustNow:"Just now",aboutBrandTitle:"Yours"},ja:{appName:"Yours",tabHome:"ホーム",tabPlan:"プラン",tabExercises:"種目",tabProfile:"ユーザー",commonCancel:"キャンセル",commonDelete:"削除",commonEdit:"編集",commonSave:"保存",commonAdd:"追加",commonRestore:"復元",commonUnknownError:"不明なエラー",language:"言語",languageSystem:"システム",aboutYours:"Yoursについて",planTitle:"トレーニングプラン",planCreate:"新規",planNewName:"新しいトレーニングプラン",planActive:"アクティブ",planArchived:"アーカイブ済み",planArchive:"アーカイブ",planRestoreActive:"復元",planNoActive:"トレーニングプランはまだありません。",planNoArchived:"アーカイブ済みのトレーニングプランはありません。",planCount:"{count} プラン · ローカルファースト",planDeleteTitle:"トレーニングプランを削除",planDeleteMessage:"「{name}」を削除しますか?この変更は最初にローカルで有効になり、同期キューに追加されます。",planLocalSaveFailed:"ローカル トレーニング プランを保存できませんでした: {error}",planDaySelection:"トレーニング日を選択してください",planSummary:"{weeks} 週 · {days} 日/週",planScheduledDays:"{summary}・{count}予定日",planWeek:"週 {week}",planMarkWeekComplete:"完了としてマークする",planUnmarkWeekComplete:"完了マークを削除する",planNoActions:"エクササイズはまだありません。タップして追加してください。",planRestoreArchivedTitle:"この計画を復元しますか?",planRestoreArchivedMessage:"ワークアウトを開始する前に、アーカイブされたプランを復元する必要があります。",planDatabaseInitFailed:"ローカル トレーニング データベースを初期化できませんでした: {error}",planEditTitle:"トレーニングプランを編集",planName:"プラン名",planCycle:"トレーニングサイクル",planWeeksSuffix:"週 (1 ～ 12)",planDaysPerWeek:"週あたりの日数",planDaysSuffix:"日 (1 ～ 7)",planArrangement:"運動スケジュール",planDayTitle:"週 {week} · D{day}",planDayName:"トレーニング日の名前",planAddExercise:"エクササイズを追加",planActionList:"エクササイズ（{count}）",planNoExerciseHint:"エクササイズはまだありません。「エクササイズを追加」をタップしてライブラリから選択してください。",planRemove:"削除",planSetSuffix:"セット",planRepSuffix:"回",planRest:"休憩",planDuration:"継続時間",planWeight:"重量",planNoteHint:"RIR 2、6 ～ 8 レップ、またはスローエキセントリックなどの注意事項",planAddFromLibrary:"エクササイズライブラリから追加",planSelectedCount:"{count} が選択されました",planSearchLibrary:"ローカルのエクササイズライブラリを検索",planNoMatchingExercise:"一致するエクササイズがありません。先にライブラリへ追加してください。",planAdded:"追加済み",workoutEndTitle:"トレーニングを終了しますか?",workoutEndIncomplete:"保存済みのトレーニングデータは保持されます。このセッションのメモを追加できます。",workoutEndEmpty:"セットは保存されていません。ワークアウトモードを閉じることを確認します。",workoutPostNote:"トレーニング後のメモ",workoutPostNoteHint:"例: 肩の不快感、横上げのスキップ",workoutEnd:"ワークアウトを終了する",workoutTimer:"ワークアウトタイマー",workoutSummary:"ワークアウトの概要",workoutElapsed:"時間",workoutRestSeconds:"休息",workoutRest:"休息",workoutWeight:"重量",workoutUnitKg:"kg",workoutUnitSeconds:"秒",workoutUndoSet:"現在のセットを元に戻す",workoutComplete:"ワークアウト完了",workoutFinishSave:"ワークアウトを終了して保存する",workoutNote:"メモ",workoutTrainingNote:"トレーニングノート",workoutSavedBackup:"ワークアウトが自動的に保存およびバックアップされました: {name}",workoutSavedBackupFailed:"ワークアウトは保存されましたが、自動バックアップに失敗しました: {error}",workoutSetUndone:"現在のセット記録を取り消しました",workoutTimerStartFailed:"ワークアウトタイマーを開始できませんでした: {error}",workoutNoActions:"このトレーニングプランにはエクササイズがありません。先にプランを編集して追加してください。",workoutUndoLastReturnLog:"最後の設定を元に戻してログ記録に戻ります",homeMonthTitle:"{month}/{year}",homeWeekdays:"月、火、水、木、金、土、日",homeIncomplete:"未完了",homeDefaultRecordName:"トレーニング記録",homeDefaultIncompleteRecordName:"未完了のトレーニング",moodGreat:"最高",moodGood:"ちょうどいい",moodMeh:"まあまあ",moodTired:"疲れた",moodSore:"不調",homeToday:"今日",homeRest:"休息",homeInProgress:"トレーニング中",homeMetricSetsUnit:"セット",homeMetricItemsUnit:"件",homeMetricMinutesUnit:"分",homeDateMonthDayWeekday:"{month}月{day}日 ({weekday})",homeMoodSemantics:"調子：{mood}",homeTrainedSemantics:"記録あり",homeSelectedSemantics:"選択中",homeRecordUpdated:"トレーニング記録を更新しました",homeSaveFailed:"保存できませんでした: {error}",homeDeleteSessionTitle:"このワークアウト記録を削除しますか?",homeDeleteSessionMessage:"{time} のワークアウト レコードとその {count} セットを削除しますか?この変更はサーバー同期キューに追加されます。",homeSessionDeleted:"トレーニング記録が削除されました",homeDeleteFailed:"削除できませんでした: {error}",homeWorkoutRecordTitle:"ワークアウト記録 · {month}/{day}",homeSaving:"保存中...",homeNoSetRecords:"この日のセット記録はありません。",homeRecordCount:"{count} 件のセット記録",homeStartedAt:"{time} から開始",homeSets:"セット",homeReps:"回数",homeWeightKg:"重量kg",homeDashboardSettings:"ダッシュボードの設定",homeCalendar:"カレンダー",commonDone:"完了",sharePosterCreate:"ポスターを作成",sharePosterSaving:"保存中",sharePosterSaveFailed:"保存に失敗しました: {error}",sharePosterRenderFailed:"トレーニングポスターを生成できませんでした。",sharePosterPhotoFailed:"写真を選択できませんでした: {error}",sharePosterWorkoutName:"トレーニング名",sharePosterDate:"日付",sharePosterDuration:"合計時間",sharePosterExerciseCount:"種目数",sharePosterSetCount:"セット数",sharePosterTotalVolume:"総ボリューム",sharePosterNote:"トレーニングメモ",sharePosterBrand:"Yours 表示",sharePosterBrandPill:"Yours",sharePosterExercisesUnit:"種目",sharePosterChangePhoto:"変更",sharePosterSaveShort:"保存",sharePosterDateLabel:"{year}年{month}月{day}日 ({weekday})",sharePosterMoveTopLeft:"左上に移動",sharePosterMoveTopRight:"右上に移動",sharePosterMoveBottomLeft:"左下に移動",sharePosterMoveBottomRight:"右下に移動",sharePosterFreeRecord:"フリー",sharePosterBackSemantics:"共有ポスターを閉じる",sharePosterSaveSemantics:"写真に保存",sharePosterSavedSemantics:"写真に保存済み",sharePosterSaveNeedPhoto:"先に写真を選択してください",sharePosterPosterIndex:"{label}ポスター（{index}/{total}）",sharePosterKindDate:"カレンダー",sharePosterKindMood:"気分",sharePosterKindPhoto:"写真",sharePosterHideElement:"要素を非表示",sharePosterRestoreElement:"{label}を戻す",exerciseLibrary:"エクササイズ",profileTitle:"プロフィール",dataManagement:"データ管理",profileBackupPlaintextWarning:"バックアップファイルにはトレーニングデータが含まれます。大切に保管し、公開共有しないでください。",profileICloudSignedOut:"このデバイスは iCloud にサインインしていないか、iCloud Drive が無効になっています。",profileICloudContainerUnavailable:"使用可能な iCloud データ ディレクトリがありません。 iCloud DriveとApp IDの設定を確認してください。",profileICloudUnsupported:"iCloud Drive はこのプラットフォームではサポートされていません。",profileICloudUnknown:"iCloudドライブのステータスが不明です。",profileCheckUpdates:"アップデートをチェックする",serverSync:"サーバー同期",notCategorized:"未分類",all:"全て",exerciseAdd:"エクササイズを追加",exerciseEmpty:"ローカルのエクササイズ ライブラリが空です。 「追加」をタップしてエクササイズを作成します。",exerciseName:"名前",exerciseDescription:"説明",profileVaultExportSummary:"エクスポートされた Vault: {plans} プラン、{workouts} ワークアウト記録、{exercises} エクササイズ。",profileVaultExportAndroidSummary:"エクスポートされた Vault: {plans} プラン、{workouts} ワークアウト記録、{exercises} エクササイズ。公開 Documents はバックグラウンドで同期されます。",profileVaultExportFailed:"Vault のエクスポートに失敗しました: {error}",profileVaultImportSummary:"inboxからプラン{plans}件、エクササイズ{exercises}件をインポートしました{skipped}。",profileSkippedFiles:"、{count} ファイルをスキップしました",profileVaultImportFailed:"Vault のインポートに失敗しました: {error}",profileVaultImportArchiveFailed:"インポート済みの {count} ファイルをアーカイブできなかったため、再度表示される場合があります",profileVaultImportNoFiles:"{sources} にインポート可能な inbox ファイルはありません。",profileVaultImportSourcesUnavailable:"利用できません: {sources}。",profileBackupCreated:"作成されたバックアップ パッケージ: {name}",profileBackupShareTimedOut:"バックアップを作成しました。選択した場所にファイルがあることを確認してください。",profileBackupFailed:"バックアップに失敗しました: {error}",profileBackupExportedICloud:"iCloud Drive にエクスポートされたバックアップ: {name}",profileICloudExportFailed:"iCloud Drive のエクスポートに失敗しました: {error}",profileServerAddressSaved:"サーバーのバックアップアドレスが保存されました。",profileServerAddressCleared:"サーバーのバックアップアドレスがクリアされました。",profileConfigureServerFirst:"最初にサーバーのバックアップ アドレスを構成します。",profileServerSyncFailed:"サーバー同期に失敗しました: {error}",profileServerSyncComplete:"サーバーの同期が完了しました。",profileServerAlreadyLatest:"すでに最新です。サーバーのスナップショットが更新されました。",profileServerSyncSummary:"{uploaded} の変更をアップロードし、{downloaded} サーバー イベントをプルし、{applied} イベントを適用しました。",profileNormalSyncFailedMessage:`通常の同期に失敗しました: {error}

サーバーのバックアップからこのデバイスを復元してみてください。まずローカルの安全スナップショットを作成します。`,profileRestoreComplete:"復元が完了しました",profileDatabasePreparing:"データベースは復元されたばかりで、接続の準備中です。しばらくしてからもう一度お試しください。",profileServerReturnedHtml:"サーバーからWebページが返されました。アドレスがYoursバックアップサーバーを指しているか確認してください。",profileTargetServer:"ターゲットサーバー",planRecordModeStandard:"標準",planRecordModeFree:"フリー記録",workoutRecordMode:"記録モード",workoutReplaceExercise:"この種目を置き換える",workoutChooseExercise:"選択",workoutExerciseReplaced:"「{from}」を「{to}」に置き換えました",workoutCompleteFreeRecord:"この項目を完了",workoutUndoFreeRecord:"項目の記録を取り消す",workoutActivityElapsed:"項目の所要時間",workoutSavedLocal:"ワークアウトをローカルに保存しました。",workoutCompletedMixedSummary:"{exercises}種目 · {sets}セット · フリー項目{freeRecords}件を完了",homeActivityRecordCount:"アクティビティ記録{count}件",settingsTitle:"設定",appearanceTitle:"外観",themeLight:"ライト",themeDark:"ダーク",errorBackupMissing:"バックアップパッケージが存在しません。",errorBackupEmpty:"サーバーは空のバックアップ パッケージを返しました。",errorInvalidBackup:"選択したファイルは有効なバックアップ パッケージではありません。",errorBackupManifestMissing:"バックアップ パッケージには、manifest.json がないため、その形式を検証できません。",errorBackupDatabaseMissing:"バックアップ パッケージに必要なデータベース ファイルがありません。",errorInvalidServerAddress:"サーバーアドレスが無効です。 https://example.com などの形式を使用します。",errorServerTimeout:"ネットワーク要求がタイムアウトしました。サーバーアドレス、HTTPS、および現在のネットワークを確認してください。",errorServerTls:"HTTPS ハンドシェイクが失敗しました。ドメイン、証明書、現在のネットワークを確認してください。",errorServerUnreachable:"サーバーに接続できませんでした。アドレス、ポート、HTTPS、リバースプロキシを確認してください。",errorServerInterrupted:"ネットワーク要求が中断されました。サーバーアドレスと現在のネットワークを確認してください。",errorInvalidServerResponse:"サーバーの応答が無効です。アドレスが Yours セルフホステッド同期サービスを指していることを確認します。",errorInvalidServerEvents:"サーバー イベントの応答が無効です。",errorInvalidServerStatus:"サーバーステータス応答が無効です。",errorNoServerBackup:"復元可能なバックアップ パッケージが見つかりませんでした。",errorServerOutdated:"セルフホスト型同期サービスは時代遅れです。現在のプロトコル v{current}。 v{required} が必要です。",errorUnappliedServerChanges:"{count} サーバーの変更を適用できませんでした。このデバイスをサーバーのバックアップから復元します。",errorWorkoutEmptySessionActionRequired:"先に種目を追加してください",backupShareTitle:"Yoursバックアップをエクスポート",backupShareSubject:"Yoursバックアップ",backupShareText:"これはYoursのバックアップパッケージです。iCloud Drive、ファイル、または別の場所に保存し、必要なときにファイルから復元できます。",yoursVaultName:"Yours Vault",privacyPolicy:"プライバシーポリシー",privacyConsentTitle:"Yours プライバシーポリシー",privacyConsentMessage:"Yoursはローカルファーストのデータ方針を採用しています。トレーニングデータはデフォルトで端末に保存されます。",privacyPolicyUpdatedAt:"更新日：2026年7月11日",privacyPolicyDataTitle:"処理する情報",privacyPolicyDataBody:`Yoursはデフォルトでアカウント登録を必要とせず、氏名、電話番号、メールアドレス、位置情報、連絡先を積極的に収集しません。

アプリに入力したトレーニング計画、種目、記録、重量、回数、時間、メモは、トレーニング記録と統計機能を提供するためにのみ使用されます。`,privacyPolicyStorageTitle:"トレーニングデータの保存場所",privacyPolicyStorageBody:`トレーニング計画、種目、記録、アプリ設定は、デフォルトでアプリのローカルストレージに保存されます。

ローカルバックアップもアプリのローカルディレクトリに保存されます。復元を選択した場合、システムのファイル選択画面から既存のYoursバックアップを読み取れます。`,privacyPolicySyncTitle:"ネットワークと同期",privacyPolicySyncBody:`Yoursはトレーニングデータを受信または保存するサーバーを提供・運営せず、トレーニングデータをYoursに送信することもありません。

セルフホスト同期サーバーを自分で設定して使用した場合に限り、そのサーバーとの間でトレーニングデータ、同期イベント、バックアップスナップショットを送受信します。サーバーアドレス、アクセストークン、サーバー内のデータは、あなたまたはサーバー管理者が管理します。`,privacyPolicyPhotosTitle:"写真権限と共有ポスター",privacyPolicyPhotosBody:"トレーニング共有ポスターの保存を選択した場合に限り、写真への書き込み権限を要求します。写真ライブラリを読み取ったり、バックグラウンドでポスターをアップロードしたりすることはありません。",privacyPolicyBackupTitle:"バックアップと復元",privacyPolicyBackupBody:"バックアップにはトレーニング計画、種目、記録、メモが含まれる場合があります。復元前にローカルの安全スナップショットを作成し、誤操作によるデータ損失のリスクを軽減します。バックアップとセルフホストサーバーの認証情報は安全に保管してください。",privacyPolicyDeletionTitle:"データの削除",privacyPolicyDeletionBody:`Yoursのデータは次の方法で削除できます。

• アプリ内でトレーニング計画、記録、カスタム種目を削除する。
• Yoursをアンインストールして、アプリが端末内に保存したデータを削除する。
• アプリのローカルディレクトリまたはその他の場所で自分が保管するバックアップファイルを削除する。

第三者の場所にあるバックアップは、その場所から削除する必要があります。`,privacyPolicyChildrenTitle:"子どものプライバシー",privacyPolicyChildrenBody:"未成年者は保護者の指導のもとでトレーニング機能を使用してください。",privacyPolicyThirdPartyTitle:"第三者サービス",privacyPolicyThirdPartyBody:"App Store、AppGallery、GitHub Releases、Cloudflareなどの配布・ホスティングサービスは、各自のプライバシーポリシーに基づき、アクセス、ダウンロード、必要なサービスログを処理します。Yoursはこれらのサービスが独自に行う処理を管理できません。",privacyPolicyContactTitle:"お問い合わせ",privacyPolicyContactBody:"本ポリシーまたは個人情報の処理に関する質問は、mail@yours-app.ukまでメールでお問い合わせください。",privacyPolicyUpdatesTitle:"ポリシーの更新",privacyPolicyUpdatesBody:"機能またはデータ処理方法が変更された場合、本ポリシーと更新日を更新します。再度同意が必要な場合、アプリはプライバシーポリシー確認画面を再表示します。",privacyConsentAgree:"同意して続ける",privacyConsentDecline:"同意せず終了",privacyInitializationFailed:"アプリを初期化できませんでした。もう一度お試しください。",commonRetry:"再試行",workoutRestSkipShort:"スキップ",workoutLessRest15:"休憩を15秒短縮",workoutMoreRest15:"休憩を15秒延長",workoutRestDoneToast:"休憩終了・次のセットへ",workoutRestBubble:"休憩 {time}",workoutRestBubbleOver:"再開",workoutCompleteSetAction:"第{set}セット完了",workoutUpdateSetAction:"第{set}セットを更新",workoutSetUpdated:"第{set}セットを更新しました",workoutSetOfTotal:"/ {total} セット",workoutScrubberTip:"{exercise} · 第{set}セット",workoutScrubberSemantic:"セット進捗スライダー",workoutEditRest:"休憩時間を変更",workoutEditNote:"メモを編集",workoutAddNote:"メモを追加",workoutUnitReps:"回",profileCompanionPrefix:"Yoursと記録した日数",profileDaysUnit:"日",profileSinceDate:"{date} から",profileVolumeTitle:"トレーニング量",profileRangeDay:"日",profileRangeWeek:"週",profileRangeMonth:"月",profileRangeYear:"年",navMainTabsLabel:"メインナビゲーション",profileVolumeRangeLabel:"期間",profileSkillsTitle:"Yours スキル",profileBackedUpAt:"{time} バックアップ済",settingsAppearanceSystem:"システム",aboutVersionLine:"v{version} · オープンソース · ローカル優先",aboutOpenSourceLocal:"オープンソース · ローカル優先",aboutWebsiteTitle:"公式サイト",aboutGithubTitle:"GitHub",aboutUpdateChecking:"確認中",aboutUpdateLatest:"最新です",aboutUpdateNewVersion:"新バージョン {version}",aboutUpdateFailed:"確認に失敗",aboutLinkOpenFailed:"開けません",exerciseSearchOrCreateHint:"検索または作成",exerciseCreateInline:"「{name}」を作成",exerciseUncategorized:"未分類",exerciseHoldToDelete:"長押しで削除",exerciseDeleteDialogTitle:"種目を削除",exerciseDeleteDialogMessage:"「{name}」を削除しますか？",exerciseBodyPartHint:"部位",exerciseEquipmentHint:"器具",exerciseOptionalLabel:"任意",exerciseDescriptionPlaceholder:"フォームの要点など簡単なメモ",exerciseNamePlaceholder:"種目名",exerciseAddCustomChip:"その他",dataLastBackupLabel:"前回のバックアップ",dataNoBackupYet:"バックアップはまだありません",dataBackupAndShare:"バックアップして共有",dataCreateBackupOnly:"バックアップを作成",dataSaveToICloud:"iCloud に保存",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud 未サインイン",dataICloudUnavailable:"iCloud 利用不可",dataBackupPlaintextNote:"バックアップは暗号化されていません。公開しないでください。",dataBackupAndroidPlaintextNote:"バックアップは暗号化されていません。公開しないでください。Documents/有思/backups に保存されます。",dataRestoreFromBackup:"バックアップから復元",dataVaultExportedAt:"{time} エクスポート済",dataVaultNotExported:"未エクスポート",dataVaultExportBtn:"エクスポート",dataVaultImportBtn:"inbox を取り込む",dataServerUnconfigured:"未設定",dataServerPendingCount:"件の未同期",dataServerAllSynced:"すべて同期済み",dataServerSyncNow:"今すぐ同期",dataServerSettingsTooltip:"サーバー設定",dataServerLatestSnapshot:"最新スナップショット {time}",dataServerNoSnapshot:"サーバーにまだスナップショットがありません",restoreSourceTitle:"復元元",restoreSourceFile:"ファイル",restoreSourceFileSub:"Yours バックアップを選択",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"最新 {time}",restoreSourceICloudPick:"iCloud 内のバックアップを選択",restoreConfirmTitle:"このバックアップを復元しますか？",restoreDefaultLabel:"Yours バックアップ",restoreServerSnapshotLabel:"サーバースナップショット",restoreConfirmWarn:"この端末のデータが置き換わります。置き換え前に自動で現在のコピーを保存します。",restoreHoldAction:"長押しで復元",restoreInProgress:"復元中…",restoreDoneTitle:"復元しました",restoreDoneSafety:"元のデータは「{name}」として保存しました",restoreDoneOk:"完了",serverFieldUrl:"アドレス",serverFieldApiKey:"API キー",serverFieldOptional:"任意",serverFieldApiKeyHint:"空欄なら送信しません",serverTestBtn:"接続テスト",serverTestAvailable:"利用可能 · {count} 件",serverTestFailed:"接続できません",serverCopyDiagnostics:"診断をコピー",serverCopied:"コピー済",serverClearBtn:"クリア",serverShowKeyTooltip:"キーを表示",serverHideKeyTooltip:"キーを隠す",skillsTitle:"Yours スキル",skillsLead:"AI で記録を分析し、プランの作成や種目の追加ができます。",skillsSec1Sub:"できること",skillsSec2Sub:"使い方",skillsCap1Title:"計画を作成",skillsCap1Desc:"目標・時間・器具からそのまま取り込める計画を作成。",skillsCap2Title:"計画を調整",skillsCap2Desc:"既存の計画を変更しても、過去の記録はそのまま。",skillsCap3Title:"種目ライブラリ拡張",skillsCap3Desc:"計画で使われる未登録の種目もまとめて追加。",skillsCap4Title:"記録を分析",skillsCap4Desc:"書き出した記録を読み、筋トレと有酸素・ストレッチを分けて分析。",skillsCap5Title:"次の周期を設計",skillsCap5Desc:"実際にこなした記録をもとに今後数週間を設計。",skillsFineNote:"inbox/ にファイルを置くだけで事前に自己チェックします。取り込むかどうかは Yours 内であなたが決められます。",skillsStep1Title:"インストール",skillsStep1DescPrefix:"",skillsStep1DescSuffix:" フォルダを AI ツールのスキルディレクトリに置きます。",skillsStep1Action:"リンクをコピー",skillsStep1Status:"リンクをコピー済",skillsStep2Title:"トレーニング記録",skillsStep2Desc:"トレーニングデータを Vault に書き出す。",skillsStep2Action:"書き出す",skillsStep2Status:"{when} 書き出し済",skillsStep3Title:"AI への指示",skillsStep3Desc:"この一文を送り、後半は自由に書き換えられます。",skillsStep3Action:"コピー",skillsStep3Status:"コピー済",skillsStep4Title:"AI の提案",skillsStep4Desc:"inbox/ の内容を確認してから取り込みます。",skillsStep4Action:"取り込む",skillsPromptPrefix:"",skillsPromptMiddle:" で Scripting から書き出した Yours Vault を読んで。",skillsPromptEnd:"。",skillsPresetCycle:"周期設計",skillsPresetLib:"種目追加",skillsPresetBench:"ベンチ分析",skillsPresetCycleText:"直近8週間の記録をもとに、週4日の次の4週間サイクルを組んで",skillsPresetLibText:"ジムで使える種目をライブラリに追加して：スミスマシン、ケーブル、ダンベル30kgまで",skillsPresetBenchText:"過去3ヶ月のバーベルベンチプレスが停滞していないか見て、来月の調整案を出して",skillsJustNow:"たった今",aboutBrandTitle:"Yours"}};function ta(e,t){if(e==="zh"||e==="en"||e==="ja")return e;let n=(t??"zh").toLowerCase();return n.startsWith("ja")?"ja":n.startsWith("en")?"en":"zh"}function g(e,t,n){let r=ea[e]?.[t]??ea.zh[t]??ea.en[t]??t;return n?r.replace(/\{(\w+)\}/g,(o,i)=>{let a=n[i];return a===void 0?o:String(a)}):r}function Z(e,t,n,r){return e==="en"?n:e==="ja"?r:t}function Rl(e,t){return g(t,"mood"+e[0].toUpperCase()+e.slice(1))}import{Button as An,DragGesture as Uf,FlowLayout as Yf,HStack as Tt,Image as Dn,Rectangle as Es,RoundedRectangle as Co,Spacer as Qt,Text as Qe,TextField as Ci,VStack as He,ZStack as Po,useEffect as $l,useRef as Xf,useState as jt}from"scripting";import{GeometryReader as Bf,ScrollView as If,VStack as Rf}from"scripting";function Ct({palette:e,children:t}){return<Bf>
      {({safeAreaInsets:n})=><If tint={e.accent}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={e.bg}ignoresSafeArea={{regions:"container",edges:"vertical"}}>
          <Rf spacing={0}padding={{top:n.top,bottom:n.bottom}}>
            {t}
          </Rf>
        </If>}
    </Bf>}var us=["胸","背","腿","肩","手臂","核心","全身"],Ml=["杠铃","哑铃","绳索","器械","自重","壶铃"];var Nf={73:"bench_press",184:"deadlift",348:"lateral_raise",615:"barbell_squat",458:"plank"},na={zh:{bench_press:{name:"杠铃卧推",bodyPart:"胸",equipment:"卧推凳、杠铃",primaryMuscles:"胸大肌 · 三头肌 · 三角肌前束",description:"仰卧在卧推凳上，稳定肩胛，控制杠铃下降至胸前，再用胸部和三头肌协同推起。"},deadlift:{name:"传统硬拉",bodyPart:"背",equipment:"杠铃",primaryMuscles:"后侧链 · 背部 · 核心",description:"靠近杠铃站立，保持背部中立，髋膝协同伸展将杠铃拉起，再有控制地下放。"},lateral_raise:{name:"哑铃侧平举",bodyPart:"肩",equipment:"哑铃",primaryMuscles:"三角肌中束",description:"手肘微屈，将哑铃向身体两侧抬起至接近肩高，稍停后有控制地下放。"},barbell_squat:{name:"杠铃深蹲",bodyPart:"腿",equipment:"杠铃",primaryMuscles:"股四头肌 · 臀部 · 核心",description:"保持核心收紧，膝盖沿脚尖方向下蹲，再有控制地站起。"},plank:{name:"平板支撑",bodyPart:"核心",equipment:"自重",primaryMuscles:"腹肌 · 腹斜肌 · 核心稳定",description:"用前臂支撑，身体保持直线，收紧核心并避免塌腰。"}},en:{bench_press:{name:"Bench Press",bodyPart:"Chest",equipment:"Bench · Barbell",primaryMuscles:"Pectorals · Triceps · Front deltoids",description:"Lie on the bench with your shoulder blades set. Lower the bar under control, then press it up using your chest and triceps."},deadlift:{name:"Deadlift",bodyPart:"Back",equipment:"Barbell",primaryMuscles:"Posterior chain · Back · Core",description:"Stand close to the bar, keep your back neutral, and extend your hips and knees together before lowering the bar with control."},lateral_raise:{name:"Lateral Raise",bodyPart:"Shoulders",equipment:"Dumbbells",primaryMuscles:"Lateral deltoids",description:"Raise the dumbbells out to the sides with a slight bend in the elbows, pause near shoulder height, then lower with control."},barbell_squat:{name:"Barbell Squat",bodyPart:"Legs",equipment:"Barbell",primaryMuscles:"Quadriceps · Glutes · Core",description:"Keep your core braced as you squat with your knees tracking over your toes, then stand back up under control."},plank:{name:"Plank",bodyPart:"Core",equipment:"Bodyweight",primaryMuscles:"Abdominals · Obliques · Core stability",description:"Support yourself on your forearms, keep your body in a straight line, and brace your core without letting your hips sag."}},ja:{bench_press:{name:"ベンチプレス",bodyPart:"胸",equipment:"ベンチ · バーベル",primaryMuscles:"大胸筋 · 上腕三頭筋 · 三角筋前部",description:"肩甲骨を安定させてベンチに仰向けになり、バーベルを胸元までコントロールして下ろした後、胸と上腕三頭筋を使って押し上げます。"},deadlift:{name:"デッドリフト",bodyPart:"背中",equipment:"バーベル",primaryMuscles:"ポステリアチェーン · 背中 · 体幹",description:"バーベルの近くに立ち、背中をまっすぐに保ちながら股関節と膝を同時に伸ばし、コントロールして下ろします。"},lateral_raise:{name:"ダンベルサイドレイズ",bodyPart:"肩",equipment:"ダンベル",primaryMuscles:"三角筋中部",description:"肘を軽く曲げ、ダンベルを肩の高さ付近まで横に上げてから、コントロールして下ろします。"},barbell_squat:{name:"バーベルスクワット",bodyPart:"脚",equipment:"バーベル",primaryMuscles:"大腿四頭筋 · 臀筋 · 体幹",description:"体幹を安定させ、膝をつま先の方向に合わせてしゃがみ、コントロールして立ち上がります。"},plank:{name:"プランク",bodyPart:"体幹",equipment:"自重",primaryMuscles:"腹筋 · 腹斜筋 · 体幹安定",description:"前腕で体を支えて一直線を保ち、腰が落ちないように体幹を引き締めます。"}}},Mf={zh:{},en:{手臂:"Arms",全身:"Full Body",绳索:"Cable",器械:"Machine",壶铃:"Kettlebell"},ja:{手臂:"腕",全身:"全身",绳索:"ケーブル",器械:"マシン",壶铃:"ケトルベル"}};function Nl(e){return e.trim().replace(/\s+/g," ").toLowerCase()}function gs(e,t){let n=new Map,r=new Map;if(e.some(o=>!o.exerciseSyncId&&o.exerciseId==null))for(let o of t)for(let i of[o.chineseName,o.englishName]){let a=Nl(i);a&&r.set(a,r.has(a)&&r.get(a)!==o.id?null:o.id)}return e.forEach((o,i)=>{let a=o.exerciseSyncId?t.find(l=>l.syncId===o.exerciseSyncId)?.id:o.exerciseId??r.get(Nl(o.exerciseName));a!=null&&n.set(a,i)}),n}function lr(e,t="zh"){if(e.isCustom||e.remoteId==null)return null;let n=Nf[e.remoteId];return n?na[t]?.[n]??na.zh[n]??null:null}function sr(e,t="zh"){let n=na.zh,r=na[t]??n;for(let o of Object.keys(n)){let i=n[o],a=r[o];if(a){if(i.bodyPart===e)return a.bodyPart;if(i.equipment===e)return a.equipment}}return Mf[t]?.[e]??e}function ra(e,t="zh"){let n=lr(e,t);return n?n.name:e.chineseName.trim()||e.englishName.trim()}function Ll(e,t="zh"){let n=e.equipment.trim();return n?lr(e,t)?.equipment??sr(n,t):""}function fs(e,t="zh"){let n=lr(e,t),r=e.bodyPart.trim(),o=e.equipment.trim(),i=[];return r&&i.push(n?.bodyPart??sr(r,t)),o&&i.push(n?.equipment??sr(o,t)),i.filter(a=>a.trim().length>0).join(" · ")}function ms(e,t="zh"){let n=lr(e,t);if(n&&n.description.trim().length>0)return n.description.trim();let r=e.description.trim();return r.length>0?r:e.primaryMuscles.trim()}function Hl(e,t="zh"){let r=lr(e,t)?.name.trim()??"";if(r.length>0)return Array.from(r)[0].toUpperCase();let o=e.chineseName.trim()||e.bodyPart.trim();return o?Array.from(o)[0]:"动"}function ps(e,t,n="zh"){let r=t.trim().toLowerCase();if(!r)return!0;let o=lr(e,n),i=sr(e.bodyPart.trim(),n),a=sr(e.equipment.trim(),n),l=[e.chineseName,e.englishName,e.bodyPart,e.equipment,e.primaryMuscles,e.description??"",o?.name??"",o?.description??"",i,a].join(" ").toLowerCase();return r.split(/\s+/).every(u=>l.includes(u))}function Ol(e,t="",n="zh"){let r=t.trim().toLowerCase(),o=new Map;for(let u of e){if(r.length>0&&!ps(u,r,n))continue;let s=u.bodyPart.trim(),d=o.get(s);d?d.push(u):o.set(s,[u])}let i=[];for(let u of us){let s=o.get(u);s&&s.length>0&&(i.push({partKey:u,exercises:s}),o.delete(u))}let a=[...o.keys()].filter(u=>u.length>0).sort((u,s)=>u<s?-1:u>s?1:0);for(let u of a){let s=o.get(u);s&&s.length>0&&(i.push({partKey:u,exercises:s}),o.delete(u))}let l=o.get("");return l&&l.length>0&&i.push({partKey:"",exercises:l}),i}function Wl(e,t,n="zh"){let r=t.trim().toLowerCase();if(!r)return!0;for(let o of e){if(o.chineseName.trim().toLowerCase()===r||o.englishName.trim().toLowerCase()===r)return!0;let i=lr(o,n)?.name.trim().toLowerCase();if(i&&i===r)return!0}return!1}function Fl(e,t){let n=t.trim();if(!n||!e)return[{text:e,matched:!1}];let r=e.toLowerCase(),o=n.toLowerCase(),i=[],a=0;for(;a<e.length;){let l=r.indexOf(o,a);if(l<0){i.push({text:e.slice(a),matched:!1});break}l>a&&i.push({text:e.slice(a,l),matched:!1}),i.push({text:e.slice(l,l+n.length),matched:!0}),a=l+n.length}return i.length>0?i:[{text:e,matched:!1}]}import{Button as Gl,Canvas as Hf,DragGesture as Vl,HStack as Kl,Image as Of,RoundedRectangle as Si,Spacer as As,Picker as Wf,SVG as Ff,Text as Ti,VStack as Ai,ZStack as Ss,useEffect as zf,useRef as ni,useState as aa}from"scripting";var oa={home:`<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M24 50L48 27L72 50" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M32 50V70H64V50" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M42 70V58H54V70" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="45" r="4.4" fill="currentColor"/>
</svg>`,plan:`<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M29 30H67" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 48H67" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M29 66H55" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 30H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 48H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M23 66H29" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="67" cy="66" r="4.4" fill="currentColor"/>
</svg>`,exercises:`<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M31 29H65V45H31Z" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M31 51H65V67H31Z" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M39 37H57" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M39 59H57" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="48" r="4.4" fill="currentColor"/>
</svg>`,profile:`<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="48" cy="36" r="12" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M26 72C31 59 39 53 48 53C57 53 65 59 70 72" stroke="currentColor" stroke-width="5.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M48 24V18" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M36 41L31 45" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M60 41L65 45" stroke="currentColor" stroke-opacity="0.72" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="48" cy="36" r="4" fill="currentColor"/>
</svg>`},zl={home:oa.home.replace(/currentColor/g,"#FFFFFF"),plan:oa.plan.replace(/currentColor/g,"#FFFFFF"),exercises:oa.exercises.replace(/currentColor/g,"#FFFFFF"),profile:oa.profile.replace(/currentColor/g,"#FFFFFF")};var Lf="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",ti;function Ql(){if(ti!==void 0)return ti;try{let e=Data.fromBase64String(Lf);ti=e?UIImage.fromData(e):null}catch{ti=null}return ti}var Ul={brightness:"light",bg:"#FFFFFF",surface:"#F6F6F7",panel:"#F6F6F7",elevated:"#FFFFFF",fg:"#1F1A17",muted:"#6B6B71",subtle:"#A2A2A8",border:"#E6E6E9",accent:"#D86F32",accentPressed:"#BF5D26",accentSoft:"#D86F3224",danger:"#C94A3A",dangerSoft:"#C94A3A14",success:"#3F8F5B",warn:"#B88221",controlOverlay:"#EFEFF1",controlOverlayFg:"#3A3A40",controlOverlayMuted:"#7A7A80",controlOverlayBorder:"#E1E1E5",segmentedTrack:"#1F1A170F"},Yl={brightness:"dark",bg:"#17171F",surface:"#242431",panel:"#1D1D28",elevated:"#2B2B39",fg:"#F2F0ED",muted:"#AAA5B6",subtle:"#8B8998",border:"#383747",accent:"#E8793A",accentPressed:"#FF8A4D",accentSoft:"#E8793A26",danger:"#ED3B4D",dangerSoft:"#ED3B4D14",success:"#5FAA73",warn:"#E2AA45",controlOverlay:"#242431",controlOverlayFg:"#F2F0ED",controlOverlayMuted:"#AAA5B6",controlOverlayBorder:"#383747",segmentedTrack:"#F2F0ED0F"};function De(e){return{colors:[e.brightness==="dark"?"#282835":"#FAFAFB",e.surface],startPoint:"top",endPoint:"bottom"}}var Xl={sm:10,md:14,lg:18,xl:24,pill:999,card:24,input:14,compactInput:10,button:18,status:999,sheet:28,poster:18};var K={pageInset:16,cardPadding:18,componentGap:16,compactGap:8,formGap:14,tabletShortestSide:700,workoutMaxWidth:460,workoutTitleFontSize:17,scrubberHeight:26,posterWidth:340,posterHeight:544,posterExportWidth:1080,posterExportHeight:1728},jn={pageTitle:28,cardTitle:18,body:14,bodyMuted:13,label:12,metric:20,time:16,button:15,workoutNumber:38,timerNumber:34,sideNavLabel:12};function Jl(e){return e*.2237}function jl(e,t=!0){return e==="light"?Ul:e==="dark"||t?Yl:Ul}function Qf(e){return Array.isArray(e)?e.filter(t=>t!=null&&typeof t!="boolean"):e!=null&&typeof e!="boolean"?e:void 0}function Aa({tabKey:e}){return<Ff code={zl[e]}renderingMode="template"antialiased={!0}/>}var sa=68,ql=8,ia=sa+ql;function Ft({palette:e,radius:t,tint:n,showMood:r}){let o=e.brightness==="dark";return<Si cornerRadius={t}style="continuous"fill="thinMaterial"overlay={<Si cornerRadius={t}style="continuous"fill={n?{color:n,opacity:.94}:r?o?"rgba(32,32,45,0.48)":"rgba(255,255,255,0.36)":o?"rgba(32,32,45,0.80)":"rgba(255,255,255,0.62)"}stroke={{shapeStyle:o?"rgba(255,255,255,0.15)":"rgba(31,26,23,0.09)",strokeStyle:{lineWidth:1}}}/>}shadow={{color:o?"rgba(0,0,0,0.28)":"rgba(0,0,0,0.09)",radius:t<=24?8:16,y:t<=24?4:8}}allowsHitTesting={!1}/>}function Zl({tabs:e,selected:t,onSelect:n,palette:r,reduceMotion:o,availableWidth:i}){let l=K.pageInset,u=Math.max(0,i-2*l),s=Math.max(0,u-8-2*(e.length-1))/e.length;return<Kl spacing={2}frame={{width:u,height:62}}background={<Ft palette={r}radius={31}/>}>
      {e.map(({key:d,title:c})=>{let f=d===t,p=f?r.accent:r.muted;return<Gl key={d}buttonStyle="plain"action={()=>n(d)}>
            <Ai spacing={3}frame={{width:s,height:54}}foregroundStyle={p}background={f?{color:r.accent,opacity:.15}:"clear"}clipShape={{type:"capsule",style:"continuous"}}contentShape={{type:"rect",cornerRadius:0}}animation={o?void 0:{animation:Animation.easeOut(.16),value:f}}>
              <Aa tabKey={d}/>
              <Ti font={11}fontWeight="semibold"lineLimit={1}foregroundStyle={p}>{c}</Ti>
            </Ai>
          </Gl>})}
    </Kl>}function _l({tabs:e,selected:t,onSelect:n,palette:r,reduceMotion:o}){let[i,a]=aa(null),l=s=>Math.max(0,Math.min((e.length-1)*ia,s-sa/2)),u=i??e.findIndex(s=>s.key===t)*ia;return<Ai spacing={24}padding={{top:18}}frame={{width:104}}>
      <Yr size={40}palette={r}/>
      <Ss alignment="top"padding={4}background={<Ft palette={r}radius={22}/>}>
        <Si cornerRadius={18}fill={{color:r.accent,opacity:.15}}frame={{width:80,height:sa}}offset={{x:0,y:u}}animation={o||i!==null?void 0:{animation:Animation.easeOut(.16),value:u}}allowsHitTesting={!1}/>
        <Ai spacing={ql}simultaneousGesture={Vl({minDistance:6,coordinateSpace:"local"}).onChanged(({location:s})=>a(l(s.y))).onEnded(({location:s})=>{a(null),n(e[Math.round(l(s.y)/ia)].key)})}>
          {e.map(({key:s,title:d},c)=><Gl key={s}buttonStyle="plain"action={()=>n(s)}>
              <Ai spacing={5}frame={{width:80,height:sa}}contentShape={{type:"rect",cornerRadius:18}}foregroundStyle={c===Math.round(u/ia)?r.accent:r.muted}>
                <Aa tabKey={s}/>
                <Ti font={12}fontWeight="semibold"lineLimit={1}>{d}</Ti>
              </Ai>
            </Gl>)}
        </Ai>
      </Ss>
      <As/>
    </Ai>}function Yr({size:e=40,palette:t}){let n=Ql(),r=Jl(e);return n?<Of image={n}resizable={!0}scaleToFill={!0}frame={{width:e,height:e}}clipShape={{type:"rect",cornerRadius:r,style:"continuous"}}/>:<Ss frame={{width:e,height:e}}background={t.accent}clipShape={{type:"rect",cornerRadius:r,style:"continuous"}}>
      <Ti font={Math.round(e*.45)}fontWeight="heavy"foregroundStyle="#FFFFFF">
        Y
      </Ti>
    </Ss>}function Ei({children:e,padding:t=K.cardPadding,radius:n=Xl.card,glass:r=!1,palette:o}){let i=Qf(e);return<Ai alignment="leading"spacing={K.compactGap}padding={t}frame={{maxWidth:"infinity",alignment:"leading"}}background={r?<Ft palette={o}radius={n}/>:<Si cornerRadius={n}style="continuous"fill={De(o)}stroke={{shapeStyle:o.border,strokeStyle:{lineWidth:.8}}}/>}>
      {i}
    </Ai>}function Xr({options:e,selected:t,onSelect:n}){return<Wf title=""value={t}onChanged={r=>{let o=e.find(i=>i.value===r);o&&o.value!==t&&n(o.value)}}pickerStyle="segmented"frame={{maxWidth:"infinity"}}>
      {e.map(({value:r,label:o})=><Ti key={r}tag={r}>{o}</Ti>)}
    </Wf>}function Eo({title:e,holdHint:t,durationMs:n=850,danger:r=!0,expand:o=!0,locale:i="zh",onConfirm:a,palette:l}){let[u,s]=aa(0),[d,c]=aa(!1),[f,p]=aa(0),m=ni(!1),h=ni(!1),y=ni(null),v=ni(null),k=ni([]),b=t??Z(i,"请长按不放以确认","Hold to confirm","長押しして確定"),T=r?l.danger:l.fg,C=r?l.brightness==="light"?"rgba(201, 74, 58, 0.16)":"rgba(237, 59, 77, 0.16)":l.brightness==="light"?"rgba(216, 111, 50, 0.16)":"rgba(232, 121, 58, 0.16)";function P(){for(let x of k.current)clearTimeout(x);k.current=[]}function w(){y.current&&(clearInterval(y.current),y.current=null),v.current&&(clearTimeout(v.current),v.current=null),P()}zf(()=>()=>w(),[]);function D(){c(!0),P();let x=[-7,7,-5,4,-2,0];k.current=x.map((E,R)=>setTimeout(()=>p(E),R*50)),v.current&&clearTimeout(v.current),v.current=setTimeout(()=>{c(!1)},1600)}function A(){if(m.current)return;m.current=!0,h.current=!1,c(!1);let x=Date.now();HapticFeedback.lightImpact(),y.current&&clearInterval(y.current),y.current=setInterval(()=>{if(!m.current)return;let E=Math.min(1,(Date.now()-x)/n);s(E),E>=1&&!h.current&&(h.current=!0,m.current=!1,y.current&&(clearInterval(y.current),y.current=null),HapticFeedback.mediumImpact(),a(),s(0))},24)}function S(x){m.current&&(m.current=!1,y.current&&(clearInterval(y.current),y.current=null),s(0),x&&!h.current&&D())}return<Kl spacing={0}padding={{horizontal:20}}frame={o?{maxWidth:"infinity",height:50}:{minWidth:96,height:50}}background={<Ss alignment="leading"background={l.surface}>
          <Hf opaque={!1}allowsHitTesting={!1}draw={(x,E)=>{u<=0||(x.fillStyle=C,x.fillRect(0,0,E.width*Math.min(1,u),E.height))}}/>
        </Ss>}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Si cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:l.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}contentShape={{type:"rect",cornerRadius:16}}offset={{x:f,y:0}}animation={{animation:Animation.easeOut(.12),value:f}}gesture={Vl({minDistance:0}).onChanged(x=>{if(Math.hypot(x.translation.width,x.translation.height)>16){S(!0);return}!m.current&&!h.current&&A()}).onEnded(()=>{h.current||S(!0),h.current=!1})}>
      {o?<As/>:null}
      <Ti font={jn.button}fontWeight="heavy"foregroundStyle={T}lineLimit={1}>
        {d?b:e}
      </Ti>
      {o?<As/>:null}
    </Kl>}function Do(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Jf(e){return e.brightness==="light"?"rgba(63, 143, 91, 0.10)":"rgba(95, 170, 115, 0.14)"}function jf(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Jr({radius:e,color:t,lineWidth:n=1}){return<Co cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:t,strokeStyle:{lineWidth:n}}}allowsHitTesting={!1}/>}function Gf({text:e,query:t,palette:n}){let r=t.trim();if(!r)return<Qe font={15}fontWeight="medium"foregroundStyle={n.fg}lineLimit={1}>
        {e}
      </Qe>;let o=Fl(e,r),i=Do(n);return<Qe font={15}fontWeight="medium"foregroundStyle={n.fg}lineLimit={1}styledText={{content:o.map(a=>a.matched?{content:a.text,bold:!0,foregroundColor:n.accent,backgroundColor:i}:a.text)}}/>}function Td({exercises:e,locale:t,palette:n,lastSavedEvent:r=null,deletingExerciseId:o=null,onOpenSheet:i}){let[a,l]=jt(""),[u,s]=jt([]),[d,c]=jt(null),[f,p]=jt(null),m=Xf(null);$l(()=>{if(r)return l(""),c(r.bodyPart.trim()),p(r.id),m.current&&clearTimeout(m.current),m.current=setTimeout(()=>{p(null)},1400),()=>{m.current&&(clearTimeout(m.current),m.current=null)}},[r?.token]),$l(()=>{s([])},[a]);let h=a.trim(),y=h.length>0,v=Ol(e,h,t),k=Wl(e,h,t),b=y&&!k,T=jf(n),C=Do(n);return<Ct palette={n}>
      <He alignment="leading"spacing={0}padding={{leading:K.pageInset,trailing:K.pageInset,top:12,bottom:28}}>
        {}
        <Tt padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
          <Qe font={28}fontWeight="bold"foregroundStyle={n.fg}>
            {g(t,"exerciseLibrary")}
          </Qe>
          <Qt/>
          <An action={()=>i({exercise:null})}buttonStyle="plain"accessibilityLabel={g(t,"exerciseAdd")}>
            <Dn systemName="plus"font={22}fontWeight="medium"foregroundStyle={n.fg}frame={{width:36,height:36}}/>
          </An>
        </Tt>

        {}
        <Tt spacing={12}padding={{horizontal:16,vertical:11}}frame={{maxWidth:"infinity"}}background={De(n)}clipShape={{type:"rect",cornerRadius:22,style:"continuous"}}overlay={<Jr radius={22}color={n.border}/>}>
          <Dn systemName="magnifyingglass"font={17}foregroundStyle={n.muted}/>
          <Ci title={g(t,"exerciseSearchOrCreateHint")}prompt={g(t,"exerciseSearchOrCreateHint")}value={a}onChanged={l}font={16}foregroundStyle={n.fg}tint={n.accent}/>
          {a.length>0?<An action={()=>l("")}buttonStyle="plain"accessibilityLabel={g(t,"commonCancel")}>
              <Po frame={{width:24,height:24}}background={n.muted}clipShape="circle">
                <Dn systemName="xmark"font={11}fontWeight="bold"foregroundStyle="#FFFFFF"/>
              </Po>
            </An>:null}
        </Tt>

        <He frame={{height:14}}/>

        {v.length===0&&!b?<He alignment="center"spacing={0}padding={18}frame={{maxWidth:"infinity"}}background={n.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Jr radius={24}color={n.border}/>}>
            <Po frame={{width:42,height:42}}background={n.brightness==="light"?"rgba(107, 107, 113, 0.12)":"rgba(170, 165, 182, 0.14)"}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
              <Dn systemName="list.bullet"font={18}foregroundStyle={n.muted}/>
            </Po>
            <He frame={{height:10}}/>
            <Qe font={13}foregroundStyle={n.muted}multilineTextAlignment="center">
              {g(t,"exerciseEmpty")}
            </Qe>
            <He frame={{height:12}}/>
            <An action={()=>i({exercise:null})}buttonStyle="plain">
              <Qe font={15}fontWeight="heavy"foregroundStyle={n.accent}>
                {g(t,"commonAdd")}
              </Qe>
            </An>
          </He>:<He alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}background={De(n)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Jr radius={24}color={n.border}/>}>
            {v.map((P,w)=>{let D=y?!u.includes(P.partKey):d===P.partKey,A=P.partKey.length===0?g(t,"exerciseUncategorized"):sr(P.partKey,t);return<He key={P.partKey||"__uncategorized__"}alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                  {}
                  <An action={()=>{if(HapticFeedback.selection(),y){s(S=>S.includes(P.partKey)?S.filter(x=>x!==P.partKey):[...S,P.partKey]);return}c(S=>S===P.partKey?null:P.partKey)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                    <Tt spacing={0}padding={{horizontal:18}}frame={{maxWidth:"infinity",height:54}}contentShape="rect">
                      <Qe font={16}fontWeight="heavy"foregroundStyle={n.fg}lineLimit={1}>
                        {A}
                      </Qe>
                      <Qt/>
                      <Qe font={15}fontWeight="bold"fontWidth="condensed"monospacedDigit={!0}foregroundStyle={D?n.fg:n.subtle}>
                        {String(P.exercises.length)}
                      </Qe>
                      <Dn systemName="chevron.right"font={13}fontWeight="semibold"foregroundStyle={n.subtle}padding={{leading:10}}rotationEffect={D?90:0}animation={{animation:Animation.smooth({duration:.28}),value:D}}/>
                    </Tt>
                  </An>

                  {}
                  {D?<He alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                      {P.exercises.map((S,x)=>{let E=x===P.exercises.length-1,R=f!=null&&S.id===f,W=o!=null&&S.id===o,M=ra(S,t),Y=Ll(S,t);return<An key={S.id}action={()=>i({exercise:S})}buttonStyle="plain"frame={{maxWidth:"infinity"}}opacity={W?0:1}animation={{animation:Animation.easeOut(.22),value:W}}>
                            <Tt alignment="firstTextBaseline"spacing={10}padding={{leading:18,trailing:18,top:9,bottom:E?16:9}}frame={{maxWidth:"infinity",alignment:"leading"}}background={R?C:"rgba(0, 0, 0, 0.001)"}animation={{animation:Animation.easeOut(.5),value:R}}>
                              <Gf text={M}query={h}palette={n}/>
                              <Qt/>
                              {Y.length>0?<Qe font={12}foregroundStyle={n.subtle}lineLimit={1}>
                                  {Y}
                                </Qe>:null}
                            </Tt>
                          </An>})}
                    </He>:null}

                  {w<v.length-1||b?<Es fill={T}frame={{maxWidth:"infinity",height:1}}/>:null}
                </He>})}

            {}
            {b?<An action={()=>i({exercise:null,initialName:h})}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                <Tt spacing={8}padding={{horizontal:18}}frame={{maxWidth:"infinity",height:54}}background="rgba(0, 0, 0, 0.001)">
                  <Dn systemName="plus"font={16}fontWeight="bold"foregroundStyle={n.accent}/>
                  <Qe font={15}fontWeight="heavy"foregroundStyle={n.accent}lineLimit={1}>
                    {g(t,"exerciseCreateInline",{name:h})}
                  </Qe>
                  <Qt/>
                </Tt>
              </An>:null}
          </He>}
      </He>
    </Ct>}function Ad({label:e,onPressed:t,primary:n=!1,danger:r=!1,enabled:o=!0,palette:i}){let a=n?"#FFFFFF":r?i.danger:i.fg,l=n?i.accent:i.surface;return<An action={()=>{o&&t()}}buttonStyle="plain"disabled={!o}frame={{maxWidth:"infinity"}}opacity={o?1:.4}>
      <Tt padding={{horizontal:16}}frame={{maxWidth:"infinity",height:50}}background={l}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={n?void 0:<Jr radius={16}color={i.border}/>}>
        <Qt/>
        <Qe font={15}fontWeight="heavy"foregroundStyle={a}lineLimit={1}>
          {e}
        </Qe>
        <Qt/>
      </Tt>
    </An>}function Sd({presets:e,value:t,locale:n,customHint:r,palette:o,onChanged:i}){let[a,l]=jt(!1),[u,s]=jt(""),d=t?.trim()??"",f=d.length>0&&!e.includes(d)?[...e,d]:[...e],p=Do(o);function m(){if(!a)return;let h=u.trim();if(l(!1),s(""),!h)return;let y=h.toLowerCase();for(let v of e){let k=sr(v,n);if(v.toLowerCase()===y||k.toLowerCase()===y){i(v);return}}if(d&&d.toLowerCase()===y){i(d);return}i(h)}return<He alignment="leading"spacing={8}frame={{maxWidth:"infinity"}}>
      <Yf spacing={8}>
        {f.map(h=>{let y=h===d,v=sr(h,n);return<An key={h}action={()=>{HapticFeedback.selection(),i(y?null:h)}}buttonStyle="plain">
              <Tt padding={{horizontal:14}}frame={{height:34}}background={y?p:o.surface}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:y?o.accent:o.border,strokeStyle:{lineWidth:y?1.5:1}}}allowsHitTesting={!1}/>}>
                <Qe font={14}fontWeight="bold"foregroundStyle={y?o.accent:o.fg}lineLimit={1}>
                  {v}
                </Qe>
              </Tt>
            </An>})}
      </Yf>

      {a?<Tt spacing={8}frame={{maxWidth:"infinity"}}>
          <Tt padding={{horizontal:14}}frame={{maxWidth:"infinity",height:34}}background={o.elevated}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:o.accent,strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>}>
            <Ci title={r}prompt={r}value={u}onChanged={s}autofocus={!0}onSubmit={m}onBlur={m}font={14}foregroundStyle={o.fg}tint={o.accent}/>
          </Tt>
          <An action={m}buttonStyle="plain">
            <Po frame={{width:34,height:34}}background={o.accent}clipShape="circle">
              <Dn systemName="checkmark"font={13}fontWeight="bold"foregroundStyle="#FFFFFF"/>
            </Po>
          </An>
        </Tt>:<An action={()=>{s(""),l(!0)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}accessibilityLabel={g(n,"exerciseAddCustomChip")}>
          <Tt frame={{maxWidth:"infinity",height:34}}background={De(o)}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:o.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
            <Qt/>
            <Qe font={14}fontWeight="bold"foregroundStyle={o.muted}>
              +
            </Qe>
            <Qt/>
          </Tt>
        </An>}
    </He>}function Ts({label:e,optional:t,palette:n}){return<Tt spacing={5}alignment="center">
      <Qe font={12}fontWeight="heavy"foregroundStyle={n.muted}>
        {e}
      </Qe>
      {t?<Qe font={12}fontWeight="bold"foregroundStyle={n.subtle}>
          {t}
        </Qe>:null}
      <Qt/>
    </Tt>}function Ed({exercise:e,initialName:t,repo:n,dataImagesDir:r,locale:o,palette:i,isLandscapeTablet:a=!1,onDismiss:l,onSaved:u,onDelete:s}){let[d,c]=jt(e==null),[f,p]=jt(!1),m=e?lr(e,o):null,[h,y]=jt(()=>t??m?.name??e?.chineseName??""),[v,k]=jt(()=>{let J=e?.bodyPart.trim()??"";return J.length>0?J:null}),[b,T]=jt(()=>{let J=e?.equipment.trim()??"";return J.length>0?J:null}),[C,P]=jt(()=>m?.description??e?.description??""),[w,D]=jt(!1),[A,S]=jt(!1);async function x(){let J=h.trim();if(!(!J||f)){p(!0);try{let V=await n.saveExercise({id:e?.id,syncId:e?.syncId,remoteId:e?.remoteId??null,chineseName:J,englishName:e?.englishName??"",bodyPart:(v??"").trim(),equipment:(b??"").trim(),primaryMuscles:e?.primaryMuscles??"",description:C.trim(),imagePaths:e?.imagePaths??[],isCustom:!0});await u(V)}finally{p(!1)}}}async function E(){!e||f||await s(e)}let R=(()=>{let J=e?.imagePaths?.[0];if(!J)return null;let V=r?n.resolveImagePath(J,r):J;try{if(V&&FileManager.existsSync(V))return V}catch{return null}return null})(),W=h.trim().length>0&&!f,M=e?ra(e,o):"",Y=!!(e&&!m&&e.englishName.trim().length>0),U=e?fs(e,o):"",I=e?ms(e,o):"";return<Po alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {}
      <Es fill="rgba(0, 0, 0, 0.34)"frame={{maxWidth:"infinity",maxHeight:"infinity"}}onTapGesture={()=>{f||l()}}/>

      {}
      <He alignment="center"spacing={0}padding={{leading:8,trailing:8,bottom:8}}frame={{maxWidth:a?520:"infinity"}}>
        <He alignment="leading"spacing={0}padding={{leading:20,trailing:20,top:10,bottom:22}}frame={{maxWidth:"infinity"}}background={i.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Jr radius={28}color={i.border}/>}shadow={{color:"rgba(0, 0, 0, 0.22)",radius:24,y:12}}>
          {}
          <Tt frame={{maxWidth:"infinity"}}padding={{bottom:14}}background="rgba(0, 0, 0, 0.001)"gesture={Uf({minDistance:8}).onEnded(J=>{!f&&J.translation.height>44&&l()})}>
            <Qt/>
            <Co cornerRadius={3}fill={i.border}frame={{width:38,height:5}}/>
            <Qt/>
          </Tt>

          {d||e==null?<He alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
              <Ci title={g(o,"exerciseNamePlaceholder")}prompt={g(o,"exerciseNamePlaceholder")}value={h}onChanged={y}autofocus={e==null&&!(t??"").trim()}onFocus={()=>D(!0)}onBlur={()=>D(!1)}font={24}fontWeight="heavy"foregroundStyle={i.fg}tint={i.accent}padding={{top:4,bottom:8}}/>
              <Es fill={w?i.accent:i.border}frame={{maxWidth:"infinity",height:1.5}}/>

              <He frame={{height:18}}/>
              <Ts label={g(o,"exerciseBodyPartHint")}palette={i}/>
              <He frame={{height:8}}/>
              <Sd presets={us}value={v}locale={o}customHint={g(o,"exerciseBodyPartHint")}palette={i}onChanged={k}/>

              <He frame={{height:18}}/>
              <Ts label={g(o,"exerciseEquipmentHint")}palette={i}/>
              <He frame={{height:8}}/>
              <Sd presets={Ml}value={b}locale={o}customHint={g(o,"exerciseEquipmentHint")}palette={i}onChanged={T}/>

              <He frame={{height:18}}/>
              <Ts label={g(o,"exerciseDescription")}optional={g(o,"exerciseOptionalLabel")}palette={i}/>
              <He frame={{height:8}}/>
              <He alignment="leading"padding={{horizontal:14,vertical:12}}frame={{maxWidth:"infinity",minHeight:88,alignment:"topLeading"}}background={De(i)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Jr radius={16}color={A?i.accent:i.border}lineWidth={A?1.5:1}/>}>
                <Ci title={g(o,"exerciseDescriptionPlaceholder")}prompt={g(o,"exerciseDescriptionPlaceholder")}value={C}onChanged={P}axis="vertical"lineLimit={{min:3,max:5}}onFocus={()=>S(!0)}onBlur={()=>S(!1)}font={15}foregroundStyle={i.fg}tint={i.accent}/>
              </He>

              <He frame={{height:22}}/>
              <Ad label={g(o,"commonSave")}primary={!0}enabled={W}palette={i}onPressed={()=>{x()}}/>
            </He>:<He alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
              <Qe font={24}fontWeight="heavy"foregroundStyle={i.fg}>
                {M}
              </Qe>
              {Y?<Qe font={13}foregroundStyle={i.muted}padding={{top:4}}>
                  {e.englishName}
                </Qe>:null}

              {U.length>0||R?<Tt spacing={12}padding={{top:12}}>
                  {R?<Dn filePath={R}resizable={!0}scaleToFill={!0}frame={{width:54,height:54}}background={Do(i)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}/>:null}
                  {U.length>0?<Tt padding={{horizontal:12}}frame={{height:30}}background={Do(i)}clipShape={{type:"capsule",style:"continuous"}}>
                      <Qe font={13}fontWeight="heavy"foregroundStyle={i.accent}lineLimit={1}>
                        {U}
                      </Qe>
                    </Tt>:null}
                  <Qt/>
                </Tt>:null}

              {I.length>0?<Qe font={15}foregroundStyle={i.fg}lineSpacing={4}padding={{top:14}}>
                  {I}
                </Qe>:null}

              <He frame={{height:22}}/>
              <Tt spacing={10}frame={{maxWidth:"infinity"}}>
                <Ad label={g(o,"commonEdit")}palette={i}onPressed={()=>c(!0)}/>
                <Eo title={g(o,"commonDelete")}holdHint={g(o,"exerciseHoldToDelete")}durationMs={900}danger={!0}expand={!1}locale={o}palette={i}onConfirm={()=>{E()}}/>
              </Tt>
            </He>}
        </He>
      </He>
    </Po>}function Sa({title:e,exercises:t,locale:n,palette:r,selectedBlocks:o,selectedCount:i=0,onPick:a,onToggle:l,onCancel:u}){let[s,d]=jt(""),c=o!=null,f=t.filter(h=>ps(h,s,n)),p=Do(r),m=Jf(r);return<He alignment="leading"spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
      {}
      <Tt spacing={8}padding={{horizontal:12}}frame={{maxWidth:"infinity",height:54}}background={r.accent}>
        <An action={u}buttonStyle="plain">
          <Dn systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"frame={{width:36,height:36}}/>
        </An>
        <Qe font={17}fontWeight="semibold"foregroundStyle="#FFFFFF"lineLimit={1}>
          {e??g(n,"planAddFromLibrary")}
        </Qe>
        <Qt/>
        {c?<Qe font={14}fontWeight="heavy"foregroundStyle="#FFFFFF"padding={{trailing:4}}>
            {g(n,"planSelectedCount",{count:i})}
          </Qe>:null}
      </Tt>

      {}
      <He padding={{leading:K.pageInset,trailing:K.pageInset,top:16,bottom:8}}frame={{maxWidth:"infinity"}}>
        <Tt spacing={12}padding={{horizontal:16,vertical:11}}frame={{maxWidth:"infinity"}}background={De(r)}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={24}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <Dn systemName="magnifyingglass"font={17}foregroundStyle={r.muted}/>
          <Ci title={g(n,"planSearchLibrary")}prompt={g(n,"planSearchLibrary")}value={s}onChanged={d}font={16}foregroundStyle={r.fg}tint={r.accent}/>
          {s.length>0?<An action={()=>d("")}buttonStyle="plain">
              <Po frame={{width:24,height:24}}background={r.muted}clipShape="circle">
                <Dn systemName="xmark"font={11}fontWeight="bold"foregroundStyle="#FFFFFF"/>
              </Po>
            </An>:null}
        </Tt>
      </He>

      {f.length===0?<He alignment="center"padding={32}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
          <Qt/>
          <Qe font={14}foregroundStyle={r.muted}multilineTextAlignment="center">
            {g(n,"planNoMatchingExercise")}
          </Qe>
          <Qt/>
        </He>:<Ct palette={r}>
          <He alignment="leading"spacing={10}padding={{leading:K.pageInset,trailing:K.pageInset,top:8,bottom:28}}>
            {f.map(h=>{let y=ra(h,n),v=fs(h,n),k=ms(h,n),b=[v,k].filter(Boolean).join(" · "),T=o?.has(h.id),C=Hl(h,n);return<An key={h.id}action={()=>{HapticFeedback.selection(),c&&l?l(h):a&&a(h)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                  <Tt spacing={12}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Jr radius={16}color={r.border}/>}>
                    <Po frame={{width:40,height:40}}background={p}clipShape="circle">
                      <Qe font={15}fontWeight="heavy"foregroundStyle={r.accent}>
                        {C}
                      </Qe>
                    </Po>

                    <He alignment="leading"spacing={2}>
                      <Qe font={15}fontWeight="semibold"foregroundStyle={r.fg}lineLimit={1}>
                        {y}
                      </Qe>
                      <Qe font={12}foregroundStyle={r.muted}lineLimit={1}>
                        {b||g(n,"notCategorized")}
                      </Qe>
                    </He>

                    <Qt/>

                    <Tt spacing={3}padding={{horizontal:10,vertical:7}}background={T?m:p}clipShape={{type:"capsule",style:"continuous"}}>
                      {T?<Dn systemName="checkmark"font={12}fontWeight="bold"foregroundStyle={r.success}/>:null}
                      <Qe font={12}fontWeight="heavy"foregroundStyle={T?r.success:r.accent}lineLimit={1}>
                        {c?T?g(n,"planAdded"):g(n,"commonAdd"):g(n,"workoutChooseExercise")}
                      </Qe>
                    </Tt>
                  </Tt>
                </An>})}
          </He>
        </Ct>}
    </He>}import{Button as Wn,Circle as Zm,Device as _m,DragGesture as $m,TimelineCanvas as Ap,useMemo as Sp,useRef as Cc,GeometryReader as Ls,HStack as Pt,Image as Lo,LazyVGrid as Tp,RoundedRectangle as Bn,ScrollView as Ep,Spacer as Tr,Text as Ae,TextField as Ar,Toggle as Cp,VStack as Gt,ZStack as Sr,useState as Dt,useEffect as Ho}from"scripting";function Cd(e,t,n,r){let o,i=0,a;function l(){a!=null&&clearTimeout(a),a=void 0,o=void 0}function u(d){l(),t(),d?.()}function s(d){if(d.phase==="began"){if(o!=null)return;o=d.touchId,i=d.timestamp,e(d.startLocation),r&&(a=setTimeout(()=>u(r),500))}else o===d.touchId&&(d.phase==="cancelled"||Math.hypot(d.translation.width,d.translation.height)>10?u():d.phase==="ended"&&u(d.timestamp-i>=500?r:n))}return{onEvent:s,cancel:l}}function Pd(e,t,n,r){let{x:o,y:i}=e.point??{x:t/2,y:n/2},a=Math.hypot(Math.max(o,t-o),Math.max(i,n-i)),l=Math.max(0,(e.release??r)-e.start),u=Math.min(1,l/440),s=e.release==null?1:Math.max(0,1-(r-e.release)/140);return{x:o,y:i,radius:12+a*1.16*(1-(1-u)**2),alpha:(.48+.52*Math.min(1,l/230))*s}}import{Button as Tm,Circle as Em,HStack as Gd,Image as Cm,RoundedRectangle as Pm,Spacer as Vd,Text as Dm,TimelineCanvas as Bm,ZStack as Im,useCallback as Bs,useEffect as Kd,useRef as Is,useState as Rm}from"scripting";function Dd(e,t,n){return((3*e-3*t+1)*n+(-6*e+3*t))*n*n+3*e*n}function Vf(e,t,n){return(3*(3*e-3*t+1)*n+2*(-6*e+3*t))*n+3*e}function Kf(e){let t=Math.max(0,Math.min(1,e));if(t<=0)return 0;if(t>=1)return 1;let n=t;for(let r=0;r<6;r++){let o=Dd(.4,.5,n)-t;if(Math.abs(o)<1e-5)break;let i=Vf(.4,.5,n);if(Math.abs(i)<1e-6)break;n=Math.max(0,Math.min(1,n-o/i))}return Dd(.3,1,n)}function Cs(e){let n=1-Math.max(0,Math.min(1,e));return 1-n*n*n}function Ps(e){let t=Math.max(0,Math.min(1,e));return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}function Bo(e,t,n){return e+(t-e)*n}function qf(e,t){return e<.1?Bo(.6,t*1.15,Cs(e/.1)):e<.22?Bo(t*1.15,t,Cs((e-.1)/.12)):Bo(t,t*.75,Cs((e-.22)/.78))}function Zf(e,t){return e<.3?Bo(0,t,Ps(e/.3)):e<.65?Bo(t,-t*.65,Ps((e-.3)/.35)):Bo(-t*.65,t*.35,Ps((e-.65)/.35))}function _f(e,t){return e<.03?Math.max(0,Math.min(1,e/.03)):e<t?1:Math.max(0,Math.min(1,(1-e)/Math.max(.01,1-t)))}function Bd(e,t,n,r,o,i,a=Math.random){let l=(u,s)=>u+a()*(s-u);for(let u=0;u<5;u++){let s=l(-1,1),d=s<0?-1:1;e.push({id:i(),mood:t,originX:n,originY:r,x0:s*6,drift:s*78,tiltDeg:l(1,4)*d,travel:450*l(.86,1),scale:l(.78,1.05),fadeAt:l(.55,.88),durationMs:l(1400,1800),delayMs:u*250,startMs:o})}e.length>60&&e.splice(0,e.length-60)}function Id(e,t){let n=t-e.startMs-e.delayMs;if(n<0||n>=e.durationMs)return null;let r=n/e.durationMs,o=Kf(r);return{x:e.originX+e.x0+e.drift*o,y:e.originY-e.travel*o,scale:qf(o,e.scale),rotRad:Zf(o,e.tiltDeg)*Math.PI/180,opacity:_f(o,e.fadeAt)}}function Rd(e,t){let n=0;for(let r=0;r<e.length;r++){let o=e[r];t-o.startMs<o.delayMs+o.durationMs&&(e[n++]=o)}return e.length=n,e.length}import{Canvas as Am,TimelineCanvas as Sm,useMemo as Ud}from"scripting";function Nd(e,t,n,r,o){let i=Math.min(1,e/390,r<2?t/132:n/100),a=o*i;switch(r){case 0:return{size:a,x:e*.04+a/2,y:-a*.49,scale:i};case 1:return{size:a,x:e*.61+a/2,y:-t*.62,scale:i};case 2:return{size:a,x:e*.34+a/2,y:n*.66,scale:i};case 3:return{size:a,x:Math.max(a*.16,a/2-e*.04),y:n*.67,scale:i};default:return{size:a,x:e*.66+a/2,y:n*.55,scale:i}}}var Md={good:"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",great:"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",meh:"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",sore:"UklGRgZFAABXRUJQVlA4TPlEAAAv/8A/EAlIkuTGjaK6+wb8/8MA4VnvEf2fAP5T++GvME+Bl5xsjrariiQH76NwTSXJSWI1kpRgH2wXq9GEtknyKADPKAJwiWjTewGMlCSSPhCrrUw+4GlDk0BqK47xylJVW1Fle0hDGdjSkNStIcl64zrMxbqy6dKqzT04JWC7kgRsSa5DEqBtlm5b4hV2uwgJMKr6kRoexSqJB0oiSQsErbgvkSQzNzgwEkkFJEEN2PYtCY/pC68ApArwjYX7J5Bw7v7s3v1dP3vBtpEkRZV/xG8xzB782wLZFH+RpKiRpKg5/iCh/IuE/k8AfTOAhKveAEQEBG8BUEuA2oA6X9SsJdqhGYGQALA7ALYCJAAR4QKADBS/IiIqAxFqOGR04RORlRAZiAAiIoAIBQAMdGuA8bKY3WxUNCNCMyI0IzygjHD3F83hoG0jQYr5w97ZuX09gYiYgP7eMlKSl2npbXeqPjUSGnfd0WjflZZ06yVtfUOnsc/OYbZDhcG4gMqBjXuVe7NKVBQVaY12veroFw5voixMxipzFUQfGhqdLXK81bjiw/VGsbC8hV5kSiWTbabRZB+LDt/jVt4Gg/7aVy7S/7va9k3ZVVziEWQ6kMFhc5hBnAADQDIIJENgCEhkS3KWUeacOsfLrbX3eV33m2QfGp3eMZDOar+LYSTbhW5LfC3ZneRwaoK+65kFGRWfwl7qSw66XU+AusjhcQ8Z3BJ/i05zoF5NsVzrvh3R/2RXLfLzKlQzAQZw1014yOEiDkButm3LnpzH8d64du4uJYyiAzAEK9GlpMwASKxEO3f7k9zvEbmxbS3bsma+EzwB7g7hn+GSQQe0QAEU8ZdD6NYBoRbgEjrc4Pwzkm5rO/ZmJ++b2rZtzW1bI/dfdHVkT5Nxbdu2bcT4EOP9siZA07NtqyTLzivtJe0ldUgdUqe0U+qUdg5Scg1qUNIpyQ2H0czMzMzMOGNmpsPYzFCDGjSUpWypWipL2VK2lC3FlqKltaV1cK2IqIrMrJ7extGpsZm5DEuphtEyMzPUyOwRM+x9mGEW8tbBZWZPq8vMDGXGNCwzhOk1w4xpy0Nco5JLZUzTCL8DI/+DLjONmPEzM+xDccwMnxk+c5q5yczscBjCPnXCcHD77OGx7GrbIsnRkx2vFJ+VvxUhdUqd5jQzMzMze0tLL30ZvghcMizZwzOmYUpL1IxZ0l+aLzRvKCyhtvY4knQhH+QHE1ABE5CCEqSgBaWFoFx7770Z77333nvvvffeaFFGQ5cvLTSghRZqiAENRIMaVBDNKCEKoiASPsEnhhIoAASk6jUNcruzfeRaZdu2efq2T9nmqY62bW22frZte1YTsJHmx/t/Fd69vhBpulUodhQVkxCIgrEiYasWD9H0kWYPNN5otEnDjXCTdBupTes3ajaqNq16kIqNchFvA9uzGF4H6Hkkf1Ajefonb6H5tZe3w8+O3+q2NQO2pv9G7y36BFA0hpIBRAVCgkAAyBZgEW2AAALponghcHsjZ5NfG7+3+L758e13ffc8eyP6rsaOv02jglcTq+rGiI1hGwM3aQqBgIJHJNoVeNkaw6UbFRtfH/gg4kxMnKqJkwIvbjF4DV//KrRN3Uoxqi9QX6BWAIn/C8JY1BsFWGH0DHhtqysmS+CGKI4KHBL8YOPw9Oz9O3UPPH0pcPU/X19ZsJYBairQUKAgqIcMS8ZSgAAxabjrxrNXYwIBvHrUhxt3Hs2NX+Tc+Xcb9d85u9qPwzjZJK0D6BCjVgKF8UCBGqyrFfAZFBhkQZbhicUgfdO8jeubXtzMtY3E/tavvfG409Y1X4gegpoICucGDwUZ0I87xh0KA5AlxrJ7xe+lGGzqhI3anyr4KolYK/Bo/+nXX3nc+lEWbazcmgkbAUYJAAQSFPqKj+HO1QOKx5UFVyxQwDt/KOmmU00nIjLEsUfEYinNKoGX+0O/5s694Ode3TdlY/VW8zcax9B+FOMl7hncXRfEcmVhBJbAMhzMzMSpGA5DSSAzHA6hihVuG5i1Esw5M69L+037OZf7flgktP34GOu36sW6ijU+yhgr7oaskYWwRlgYgbt2Dcjey2NZ8Agygy+Gw0wcIlwkF2ICiwgI3BIzswYzBR7ux1zu+2GdAPtPTE+BMONO1ojrcI/7GLJGLIKPsIxAlvaFNBjuDs9iOMwMvmrSKEKbwpDDcYEVIqYIHN0/eXnTlwKX+vORjgHqK1ZDYNzJGllXFh8HeRmxCK4LywjCgrFEd8RyaZb5whClq+qZGq6TGgubiNgvjsmXZHfD+fsdf3n9z0nvAAaJVbFSb7jLWO5XxEdkCATXBWsEwcLgrnvFcnBVg0GryC6UCULWs8AAyk1SBc7F+LhLsrvsN+1X/P2/7OqVZVttFigL2ofCdbnecTeQIRBcLXgJol2MWJABy8FVqxq32UzHOcXQKBNK2KQiKXBRiFFncHDZ+fsPP2jl/sxNtmw1GmSegsy6rpBxDYY7BFc614VolxGaDN1D3U09FlvF6c75zllW0Ga5SbkJCJwUGCyweT/hB63cH7mxa2umMiigyPBXd9wHxMErLK6s2L0P7Z1hd13w2PJv/FN3TmEga5VbSFSAwLYY7ydwej/gPn//p4Qw0tFifvuQkOlyH/GSFfISVoZYZHHVyWBFPy/axOFDZcVmjDv3p21743pfEWuc42Qq56SmV//ORuajbvqpq9wDT+QII+ksaKLAF7lRNAA+xrjLEuPO3QhWWDGarEGWfrwQgXHgjk0rN9kszyXA3CMj1rB/mnVOvHq1USSK/mf44ByB7NXs/v58IkXQN9+E3Cjqzf3KPayMWOIlcCdrQFgj9MJYojvsZ1mAEtgsz40UQsuwGBlh6C61FM75xTnVpBLYGeN/ClxZtR54+nIgwNoL1HUOr2Reh8Sd6wqyZCzCCmsQfKQXGFnaNexmZpK6SVn9dULMuk6ELejeMTO1dU41eYWY+CBi8BnemXr+6nT5Px8vIdBVIA/g1WQFBVeRJWQJ1sgiLHyEjAVL4Epv6Iapv0lV/vUqxIhMIYIaBhIsu1P7xddqogIh9sT4D592NRKoF0OVylojAVVTZBSqOQl3rGDcsbAyluClCVzt9cPMbDapSrFr4orQJrAorIOKdrlwU3xxzi82oeIDiPhTYMmqs4NpboHmQsRRnmOyn4YWaK6cEcQKxAtZjMUdy3VhLLHI2BtFZOqe2IpDkRuRULPJMrOeARLdhc3G6G124GRS1lmoEGJ61HnuVeZym0GyyJaZOIIomHMMbLABG6hTasWQu8EdYQ3LyLJkjcVwZ4mBpT9N7el1s7QRIaIRYkIS6xNVQASlOu/XOIfD38dpwllnoRKpZnCAoquKSEkCJfM/evj4lbhLyAo5RTkhxLiPO6xxZzwF+D6IBI9XBhYwTEjmeXlos7Qnzy0GZEYb3ffaczi6UN/HyUteMAxQiSCUuIoIlIuhALn7yEtiJe6CCILAWecrZ4aP14U3BabweOPJPNw7Fqkmz8vS5iXVXzeDYuBVh0cR7XvvdYejaxvANuHRjhGGK3jbAZRfLa42jYMipQgRRIfyEll5iYgVwZ3AY0EUX/tUX9e6fmQIQw/9gr4nY7kzmKSAtZuHiHHnutDmqKIKMfD+PUs7hoNvy/6HBxtGrOsCnjKG5DN2LYOrQvObJixQjKoPHyUv7iHuZAXX86r9apwI5yt1bupTfe0YDn2G72vfqzf+aq0YmCSsq0qqky7EFOtZpoig4P17B4eDb46/+YlrxGIIBFjxm9ANrwIiIkJE6VcY5KOscL3jHoQsBNE9C2fNOu3IxXb5MAuFTH2fodf14qMlBkuOxVYHP8mwGGSTCShQ7x0d9t9gHeLt7b2BDAWB+NpWRFa8gCYYW3kNGOB6dx+RFe6CrEAscbSc5VQxsvlP3xz1h0XWV9//6P7iJQuwUNmDP70YFDrJFAOIthz2Lv5MaL71rW/x9mCDAgYE8gay4AoXi5yBCOE8YLiPu8gKd0FW4E7sR3eqE5dbdzKvTp7EB2EK07/nzxv3l7wwgcp+kg9WHC0EY7J1jMJhKI+NA2+HvmX/W7pegS/exHOuaIHJdOBI3cJdZMWKECu4I/pZxtkUWEaMLCdH9uTJiuHwPn5a/rzrWkZtfrDKQieKdbOuoKS3N1y6er61x7c81QcyAIqI7HBeZaxgP/PRXdGD1jEYDBcvx8d4id1MJ5R5ln/DuspWVXXokYsiC1MKr31ObmahzIMX11y58t774cIv1t5bb/cJ6Vwx3gxFVUaDUeaK9YOj5pEK/eFg9QoWwhiW/Vi11Dzh1amyZVXlBw/9dFsUIbJeFDA859hwqHfCe8Zw4bD/5h10ZEXVaE+8D/DPK9TP/GpX7UMSw2x4bcqF5Qnv9idnmSq3FVV1qHpPJ8+17ynEDEyoxDnZsMgyL1vw3hMOB9/s1noyd5iCUcNLjfm3CP5iN8RWpO/eNNtADaWdUM3sdQdqb8nOhHMWVGyWlf0k6/1HPqQ1p35amCYbFlmGV95rxyVH62GwtzzxAwJ4Ktw/XaylRnxN3P0Mgu6+2ZVo4/vAmOZ0eTWvTP3ZWdo0U0/BVjhbVX5Sw/y0kERoo4UO1XiF9552NLWaN/u1nghw8bDRqPsWcqZZPiXY+TXSrIDAtRXo3/puyu6m8Mqs2WkXnE9xdJ54ZbPMDx3arIo6LUeL9QGFGtRz2Li4VtNd3tUDrjlsLB65ZsEnxN271LofkaaCqqAMQRdWHFFc3yjF3BkufEVhXrBcOJ14tVluloc2RRLaDAYmsCFbNyj+MMZf1h2dWnh7F84GS8PGwtYVDb4l3Pk29fkJgkMBQa9DuL7C1IP7Adxe+uWPNsY4sCnd171qJsv+7DiZNT+xGUXIsxDzT4pMJ9m6CKD4wxj20nDwzeFazYFODpw14iZba3u2/y1u36fWfUzY5kABVOBOjD1YUTaqNnkRyqs5tXPUXnp3iGHpLpfmYEubl9WrP3HL8vF+zbreSXi/DMerVw6Wizt865CLvRFRC5QLqKnSSaJv77YryZ8JE4aa+HyQFe29menwEC7LTQ6W0pIfqsrBX3H/eI37iBG8t4bd0Xvat2YdOPitnQPRiMgh1lLQFgBNElQF7VpBNvNkI7H0y8T0yW50V/QW4xzOF84eWKjAHUSP6mBd435F8J5D+9WrceQ5DxyAAy4yPpko997pUBH06t+tGD94xf8HectZXs1JweeDrGhXY0Z7t79gNhUw+oxlLHlP40ILJR8Zd7zXvtgde7vDwcdBbx1aOxw44H5F5I1YC2FbIOmTnaiOBZ0+E7+zQvw7W5wJJhSTqbB0FyykWdKbuhO4TTvSLMCsZ5NM0XHHddkfa+8J68CTr8ZFYC1yTTQjrICqOqV1HKqC1py/MjzWpY1KbTFN7RyeNCxHZ1OnrfJeGDIuMgpFUbPIsLzvncPq1DhSvcP1RJZy0YBmrsUqBG3OooCiqU2BIuhDABtXhF/p2u3vD/Jk8ck0lZpME/feg2JaHWR1ZqPmOT/JhmMdkhWgZDCRgZ/o4NKvI+oy1VuXqJ+6FlGRmAioqNL+BO2pjgUdviSfvLYC/MkbB4LJaZowa/Dq6Jf2l4P19fw0vvkYHZJRoKAGJmrg/do5sXrnod3a2yb2qw7V4+SHl983jpmgKQA9TU+TWyioqqAFj7j8toNz9kGK1qm8jonXifyvJyuERSzZq0WZzlf+sXuudxlZIhm4Mbxn2R2ozhhVR4qB2rENsBq4FA9u4+GauRGxEGhi88NN6S5toptKZJPCB+vst7nv3eJ4OKeTVzQLS2fBXT/aydflm5dvXO+uYoUY2sJ7WDsXriP7dcjqpDvnHm7tMSXGgmZJJeoQ0nSTTU5877e1rbIeJEJ5NfHawUK4a5d02vmJfEyu7q6COzEgnfew9McFdaiqc/DNvk843sVa02uxpqSdqWi7txbSSSWbFW2S9W1s4+3G7TsmTCasUzes9PqfqI/3ZCTcRxArDIjjq9evnUvPTlkdb3sOcDJg7VTEnMTIx1FFleosPRZTUZJv/u6/4NvWFvuc1PzarImpu3oLwaqvRf0VKxkRMu5IRy/w6dHGnnVI7dSx6mB1vO2AiweMomYjVumLfRSg52DHatbSDaSSbzbZ923ql7v06upD8no5qWkaZrNYM7p3fEI+xj1GgoxYBLEwiPa9eqqDdcinnXZp3+B46lHcIOaaoDytPs/RspJbkvSmg0VJvtnk9S/E1W9DP2VjZ2DC15rFufRPJNe7yBoRxBXuCCyDaN+jaq879mpHHVJH+m88TvK1gbDvn9T7y0JuJ7yIagtKt+Ge9NpUkk12/pRvOz/40hx/kC//a2MaDLuvObPK/SpZEkZWEK4Qi+iuEbsnLjn3cHbUIVV1Qfn0E5yw9i7D/ml12mIeF9ACDufAXrZbFCX5ZrO+/EK2jn+bEcgUMSojX5as82/A1hDuru4hImLJCEuIfol+ufSScWSMnnVouHS0tnaqSUFiKGgWVMHlbiEO9tbaWyxTVQWN+k3LZceZ+dIAnV8PUqTK3cjd+HQfEXeuOd1FR7wEIdEGN/t737dXe4XzyNF1hIHcpLnRaO1Uk4W4DEg7Byhwt1y8mn4KCVTHgp07E1+6TM4XGFSYI4f+w4/yuJeHIHeNfLVErAgiL4jdaKt2UtXZbNg/oDz5OrRrGLm10ammS1EZCOZjvtdLO14ivdnzijXNhepY0ODzl4fAOoH9lIeMehmj7uGeM0LuiDsRXoTsPON5np3DZRyq2mMdc97hiBIXRrkRsRKVE2Q+csIrOAdVO6UNLKTXjTWd6ljQ/i+wPAT6FJ7K3SVStZJzJSSWxBJhuBMXVieo4n1jeP6qvYvdaLR2qsnKu/lsAU4LXwA4Or5N3QVZqEBQVMeC+iwLgSMiFik5lVGIu6/cQ8RdWBGGLMF5rJoTyvdpTwfX2qlLqHqCgtHowq/d5IpmnCDdyAkZZc/3WFwjn1mZLVchQdXRdIii7KpTHQu26LMvB5H3DVCswFKJbv4GWRHRu+vECnw6dLjeu3x5zlJrp3qj0droJzTLCZ9NcMXSD3Kvr7qlHx1Hz6kvzfyf4azrpJCe1aFKOguHjgWLCfRdBgIPBEZBbnFEIuddsiLEHVlhxE416dWB91Wd85Daq0NnRzlen37C6FSTUhQDb9oW2tiD1/JKo7FxGxeEYS44+oqed7v/DdqbunVRf8Ep4/FYsFG/p/t+8DnBxnpGGLpnRD+CiH60afYrO/vnecjaUUeMzmG39rXX1preiCj8SOkmTlAUXOm18IfzfqYZXG5/sBOwraRJdvZnhzDN+adsuv4Xci54977f+11THulViETiK4iIfgRCtFfI3tGqztNXrT3GEYcbrUXga0e51mCqUX5HIhc08Fp4jbZk/mtHNlacy5eM3QNouY6wniB253zdtNdv5/uUd++xXT2n8KI9RSBEtAtXog3Efg6oepK1x6G+cTDCra197ab3NTQSld/5zfzugsKrX/hBXK/nsl6P0l6vImH1V2e5uOlmmeaXf9BmVr9zv/6Px6035pchbsQZiNiPOJyB2I864GnUgXbtVIODNTdaa/qqhk6I+j+RWMCrV++18It7kKvqyOWOfL6GxizQctlduUh2sMw5N52/2df6XfvhXyx8pLHuCiECIUJQhHTa2A/GkXKel1GHDheM3IVx4lSTUiP+JuoHYlYU9eop1HueqLYQdc5hcbHgdlZAifRWoLCOzSPtfDSNNz8WvmubrppzRBunNqKNNpYM0Wag9uLS4jyfgHIeqp2RG639laZmojL0Lh9JAQX16j3qt91kAOxoBHbHJjRngJRux92lx6Y557/5jv3a7x532hhfIq7hK4lACER0ow0Su4HxRx6q8qSl6tP56UV1UGf5/0drzbwqiguiOEOiROFVpRHAo96D+kvdZvq4fOSIBecuvFoNUNpfncuPLJrNTNjs6vRu/eh2/iOhqwsj2titDN04Hu17dYAn6pbd8UlVffr0PzddaMZQXMYCOcV7CkBRvAcKZs6U2YvE4xyxgwO783BYmAUgvd37kwWT+ajho5n/bgn0oJtIJAIhkM7dmQ5D9uJJh/Vk6Q4cF+Zro6avaWosKhc8HnzuTwmuLIG1dP31fhN2fx9iBO/xHpgqMo3AJGWCNN11oE3pLua0AdG9q77vt4gJiAELoi3RRju0KeLS900dwnoiBzhwbjT6xk3m/ksUY6KGDyuC5eDCxyPu961Gj8IMJ8BEZwPBBNrtxfFZVQUT5pw2xpsKFtdNMbSOIUx/JeetIQhEkJImjqfzHsrRAesi18I5RqO1pvc0YySKEdECBX2y4k1KmtWYYOev3cKPAQW8TjzMBNpbzYUTZoM5LfaLC9G6m2KrAxAJJxEI4klHOkW07/XrgOFJXcIxGkXgrzQ11dQFcUwFBKPeeL0bFpYLJ37jSu+7ntIvwAOhUQOApu2vZh3phmDaRxKiQxe9vOlLASFaVQxt6UcQiCCkCeLC94yOqp3h8gJwjpFbOxV5oREXxDEmVOgrfY960Z+U2qOWPeuwsAZ4JhOSJgSt1l73sslkTmtjotWZeKB7tv/7SOUYCpMM2RoSgbh4NMcrHZw9qtZl1eFwjNzo1Pv8Qn/vb59Qb/DGq2eonaUm9gpF3bU+cWtKm/bCFsgRFhNmh8mESojCN8Iqd08gtQSE+F91I0pkLwSC1E607+Hc2V3VjA5KGTnWfkvTlS8UaSyOgvXqDd4U4DOPN/0564AqZyHaDvPfQ8GvAxbKUdOgzbmOzPt0+WSpAmjZPUI0c7SsHrJ0I546qnjvOYdzfBp1qrI2+nBNTXwhUe6IeryBfgEUffAwKeYrVb2259x/bRwGgAGUHLeQIZ6hlU301sTSzmNmZe236JrX8PWvQoIagInEV5FIhCJ2Q5oghtVrf+KB8QQOHA7nYuNU5EpDU5HGYs09UmHwa3APuesuuFsA6qGsHZ5IudLb7l7fCjBRAGurfLT7b2Fxd4AJMAH1CTydV4e3VoiGS6Shbpnr25VioqBlrwYiKCjdhiW679eecTISzruEA+cYuVPvs8lUpIlIc4EChcHj5T4WywvedFdmPIB6KD5AsaFq7et4tQGakqzsr9rxRXhmxdQmmQATUJ9IL2Hu9SfYmIir45W6JYb6OWgnEmmCUHYDQfSi+97TmoRzjJz7hLdsMvHz/rb1mcd4vNE1ljDgg+rBK4CyfPCZU372seVnds7P7JSwaQlJnYYc5i8faA41qV25YlJGDtzoR1yqN3cbpj4JMGmjpP1ZPdZaK3j9bhGo51AkohtBChFEt/QMwsJ7l9ZyCYfDOTeKvO+9PUrEjKhk1GO8wRdH1LPEfSy8vdlfUKQ8Ub6fK77f7iv+EoclpYnLaJ07LLnZFmZbb7Zi/j0exSeYJKzVaavBYg92i0Bt1Dn9QhHE0RvOFNGOpr0MhwPnWPst77PpqT8VK/dIBAKZ9wbjCwy+T6yxYDm8IKOA5xlmedz3Gze4PFHicCNcfpIJJY8xF2aLZPYsM7OSsAFFSqpVLK9Mu9bGRK0uudzuC9HYkQhwI5FIBIG4ISicyn7GExQKzo1GLs59Ded+cZMZ0RJZ32f08YZ+Acb3UZYFby7cJvDKH5rjdS7Z3Oywp/yuqKrLHeS4wAFAHEpsUVugvpR6SBAY1heYH13CWgtld2LBCpEUYNHukIxqAgEciIMFUbohlOBWrI72/Racg0Kh6qzRqc2pQE3uWoe/Z8kTIudNP/NDTN9jvAkQjKePeoaD1fugzTm2RW9zZnO3w+zdEDPljIoAisO50eQIQG6xuQOGV6vucnbNMWAt6ZPZmLCWr9PEq3WHQFUHqEokbhERuIkqAlV1fnXqBt7rF1TxE/yl/8b3C1MFMwVT3bbTADcfr7nc7l+53maIoRn26RtPX/vQxxvFY+Btdbof4IQZHra1fZPTOYC9HjSyxR0eg+vhcBMm1uSABet8gAkxoU1seQwhEAspU1sm04G1AtW64//igLh3kpXwNyigmQfFpyigpKoIwGHSS0pKx/ePWNucqpjeYDplum57QtLfyMm5WmSCkGEo6fvH6LNgicWC5eAH4EbOOSExffh6pw8HsC9PG7dsSzwjyY1YUk5gwsSSatVrueBwLcLdTgLlQqbp4JxzY/i7IaYioCpxj0TuzihAUUwBCh4FJVWBw5RACZQl3z/2WhVmeOvTVT7dJbyN9qejpx6ZC95e/zHeXj9YDr/pP6JRDsAdqzdd7OstKXeZ1zNAWeYmMOwEJoAFJhnY62UAKGtqy6TMydx02DtxqxjKQE/dPZKViK/cBQoUFDI8CkpSgcMOoITSuZiNSO5fvfV6YrqaZzzdW9iLNaXqaun/iH7/PbH2VvPBgVLk4GxIJiDFvr8YiWdXH7GtHpJlSjnBM2FiSZ0Upfv+i3YJqqxX/VVMc2PAb2vCdyFa9YrFkLfnFI3cJfK/RkKBAgUKKEYBlMPgcDDCxdo4GeNqibdeT0ylTKW5mLfAA7LRpLGolcguVght6qSmyJzOtvb43aFM/+1dMDx1l/6bY60jH3s6PJu1JSoN1c4tQsy0W2okTmNLW7A1D3lem5eYy12IoAiBCR4mwAR8GQV+Qj9t8goTr/Bq02a/sH3d3oUIUvPYyPJsYySR/K8RsaLkRhVQfA9QOAwOR/5bTlJTqAl/8a3XLfXc9oTA8Z3KXSsmrqfcvBYeAmBydMYtW33EpfKIu/TdLmm0gX6QCwpjnXzJ6nxw8SMAq7R7U/ZcLcZ2amaXCouUogjAOnWn5tyxzUdcyjf7s+1wy2dW7/Gi9r/W9tqn2BwsngnJycT+hDlJYjo69V/nIwPehYhlSjPFZWqyeyJZEhJQ1KOoA+UwOOAvT0KFeuAx3vX3rYeE7ZYnJP3GPOf1xMD9ljOWVANYx5CcZNvSPLcqz8xyOmiBjWmYfsGc+hcVaOSGpfXx+9K/vLj+Y64XOXFQMIAygUmd1KsId2OFNuCW95J3e1n73+U++4nL9VOLqgFYcoxlMvnQVkKemUwsTLAwm6k755zmo+n3LkjUpaNYiWuPU5+5xj3cR0iaLDcoLscidrFrkZe2LvqmS6oWeIzHqLVbnpC2b6TnvIr4kSvFSAkTNUxAExg2po0XlOY5pXyNNKLRRar0nU6ms3PpC/hjB2l5/F7jhFdRfmRnzGyiAEYhAQ3wBop7NeF+ZBvJ2++KhWtF7lr93HyUzqWltfWUFycz1QjlTwATJpTurI0+70IMibKYijIRuy12SkiJzWOXB7uklZWpJmsPPtIPiN0Qav8zpvZzxbU7l3eOXYszbF8+7iXe+kN0fHP2vZr4mddRBv4662CYoCQN6XMpL6+au7Ck0WTlj1EwoT5cgvHHGuMKLT/D6ykDC7ECSmpGckIyv1aE+wx3c4W2ksfnY2nHcmh3KSyCx2oaTYXe5rveBp6TMfN/WIiFCdPuRDVs9H4XYihKEKVz7cHK6/nqVM6aX/N6qtPXn4zyUe4kkU9F2w/Z/MnFC5SuFhN/nQmGRTAcXb/Kwzt+1Ud3pbG4yIHHgzYHPzQu4R6d9P/q189Lv23eI560ZHQtYcHSCT/GT/N8zscB0JCA5QkXm6ppbtrtXQigpAWLr/XH1Lmlzi9fneU0x7nIvRSvOTy/q77ExW9skRUmapggGC5cv+ydG5o00h6w2ZhSjwewtGsPjtQFT/yFtNFvkXde+aP1k72SvqiwJ0JHbsYz9vAjHjweFmovO6Y5N3q8A5dbvy8SO6Kx4QDmtD5f42vlrHNarIJXpRhtXz7sLk66y0UN1SK5CYZktBcsNKgdSuFS8T6KR9U0fODDh056g4WlcYHUQw0qnHHw3Dn4eZqudcSN+LEmMx4PC5ZZVSV2G5NN2z5aDZ+v0WcJQoQs4M3L62mNL8dJnfMTqywWHk/x3C76EC4NbUhOgIxzuHyBCSwpl2gOmdX9DAiB1OKDC+d9BqnrcPJFL3F4kgaBpKOz2bOLTzkBPm0uqG5nTnj1SMYjbZ4vdhQGC5butOrk33CWz8+zvvzEA9zl6mXO6HZ1Mk1LlgKK4UkXmHKqRiLBtvZ1BnRePcOCx84a96QM62RyfL0TGOdem/7/d8Ib5feWGPFQ+FK7HF86Xm3a5fkCKwpYwBqnNU6fJufrqViw1trimZ31JnQ46466U6Rby/CUS3dr9p3GlsTF2DHL3bStouxX1/MAyYu2ZZ8h2UT3HEfKtKxGapaOTn70Lj7mBHhWo45MzFmzmJu2eb6YiFa0XFjj/LqY5yfLOF9ePgFsW97vjPlBHZzBjm3ZAzahanjq1fi7zNsl2NK+DGiLKuXonrzgZuMVKXfp201A9ZPOYOwxSUxgi3vO8I4OuDE/1mDKw2J1ai8OzrnR5vliKIQFi8eWOlmf5qnm6axVWu+525Nfhg6flV+kMKSanH3DnLu2qCdxcXbV6QPyzu5oDOzInyG5zUfMuQdsvvPMzyof1slZ/MduvsWD1VO1006miY12z7dpi+lr/QVrDV/CGgvLwVR01LtMB8dfRfxIrIBOcHrOlZjXwn3qjARzup+COXRqR/ABUzbmVYDMWIfGk5TwasqvHO/g4vQFZFyKxaS6JpP5qkz1SIvn22h6Vs2ehWGxBpZlAbYu70aH9xlDC1oiOY3zfLol9XXE7xxPzDQ3A/Ijg2JErjO6WeL4a4hfgQyUpDdcXA2Iw4JK9xtndHC4zvVwsPjSwenCP/z5NprV1C4Hv2QZDm5b3K+DB2TjdZS/KVHgNDzjSlnQytU0lvgodXrodOnW1XOx5oDElTTy5HR8jov6JbwBDdy+Pb4RqV+yDjB7s5n/3PNtNHY2czarc10srN5gpu/q4NfuYQmYMA3P2uNey1CCaV0POHdO7QtyN6MjSN5rOcGQpWRvePJ8dyztYq6DGl2KW9PCl70wtaXmNP3X70I/+NximJax7M+WI+jwcnHBIRRweid3xszNuCoxRQ9tnvYdU/QlfuiOmMrJE3f9MTxhdUrLt+ngNLaFdFm7sEzd6cLJv/J8WzXcmUu7pstn+75OfiCp4x2prhUTiammq53+IEen1ZG4liZGqAFSO09cDbBDUx3w0RwWvqQazE51io2Gz7dF+uyccOLeWZ2xmunS1cFN2fMx0pznM5Up+fXIJT5KQAqcp/M8CWI4fs7pzQGJX0uqWs+zmz/5J7zgGUhMlqrqdF+loDwSPN/WBsrp8GLAi6E7VTo62KW5TRRQw3OXCXbFXIIabSRPEnIfAff+Se6KAmpAOXg+x7/k0LwKF4S0YDOXhqqqzismivmTnq9fddZOfzlYU6aD3Vqim8Pv6LPbJ0JnUpjTpL4m8F4St/8dvefSMZ6oEsD7uiAkY93UVn0JE1Nb00R5/o0Up1fK/mr61dQj08GiVlK0O4Ifvnc0qCVqNVWWHVNS4q9SEmYq8fg/PGMMcuRZFVhi5YKfQ5tzMe2X3X/nnZgF53k20+EFA9/BQ6Akx/lsicn5EInAhtSb2FcN0yQewlZO3eqMZ0k+/gUopTAnX8LEZIZivguP1BLn8PTeSCMdxHaxQOrp+b+QcDKhUFUzUJ0iF5nESRm9d1CB/K9fcEsFNSem1ZuUaSK2qfb5Hqjy3AYZ0UFBsuS5I/pFotNTAZsJY5BmYTxHqUBpBhc8ILAos5jauZhKW1RlGyqf77GqcD4LVdVBSGIdUDCeR+yGMolD7ZTd8lBiaL9gPIOSzGs2F9gKc2JqJ6b+1H2cqp9vo+KT4nyC0Rmwd+5g2hm6MtovsG6XiFWD9JaDUTQSt7uTDobzGdJNXZkLDmKn4lU7mfaLwgPlz7dJuXN60rNjQCMrHczQkVY6nyGOfj/HnJdolhrq+FmgGZXEeT/34hj75TSeLmn5bLZd8Mesg6kwHaPgZzzflpZGnMeqM3oLGqx0sMVI27fH5txFsumK2hwqbZNKgjnQBk5PHbvmX10CzIlaE9N+6f+rz/dAMVSdRy42i1roYM5SA2n1DLFfBgZ/NnH7N4N6woZLt09sT2lrjCc7mM245YKIJTA9AuYy9Sc3qtlmPErx8z0uElvOoj6ZvU+HBrCoQgdfY7sFlOT5RHH4kN5tvVnizVhaFsIIqBpjKXGXlna+OD3/9jyCC5ssOTtRTL7UnVDRxgOx53uImPakbp3CufMCw54p1wH3mGZCao13gRm3HE0sjgVar0dAol1wIbHFMmO0cXrS7JUT4B7zbp00KVgKamJaTChSDY9N7PkeIncrp+6pqtSJQTFgQEMrN+V5HdxjSoikqfMp4tJnlY8jucRcGxURRJXFnEucBp5dNW344kkurNls1806uDl7bkvqnEzttCi7cfuZ9yT3+X7P/oltUhcnJydKezocTBCF+Waig4uDZ5eiaecXTxCXhpZnly+SuP2Cc21EGPp7nLs9wHOy8W08aS54Zn4cHS4xReqkehMTcmt4oO4feL6Nmu91ivbkPENcums20gHPr5rfluasZ7PPKl+E5BKFiFqr2B0wGtFYGAqJJ/lebZx1WRwtJ8Xzqi+zV2pivq6dqb1B+Z5NSn7689nkb8ruebp4+N2G3cfN3GzHng7OBM8ppcVQF8TFIeb55euk7PYYDhGQ03HPfI4keFEpIaHVUJfEhc8pX4QOz2ZPk7nExIQ1MbUVVG62+ucd3MixnJyedABqd+4/owPOAlcKl9b5Zefer84gub15mwxH6jgPnJC7wd1275JgIyK0wP96KC4sr6SRs7imkwXGLFRTmVBVdgs4BY3FvW7Y+MXp6Rfoc639Aw84rnXAjghLQjvrQFx8pTJxPHHeNr0OgDbGzicFznGp8jrnJY5froy1GIO1FxcvqbZTM3T4gKwtcAbpU7+qCoUZUsXc6IaN3xIn50XDwEAk0GRl5+ELOmGnQi/NgNWLi/VjLGqF5FzzsJracFgu/KTyRI3MtvZhCd7Yx2gBq5N5WfkV6HSRsZgKWJjaaKvsOlAZoYJudsMm3xPdc+9M064Bj+Efnj2udXJgD0hLX4jLm3ILrJC8aGvzIhmO1i/VKd2c7eVlLkrw5AdSnNolMy7fo9LtO/m8uxmgZTVPq2IJ0LVu2ORbOBtneseXwUDDKzv2n9AJF17YliUuz5uqkfrwISnotcHZwIFzHNvS3i2Fg3lnjMYSlx84l073cMFtsRZqUsyLCu05JYYr3fC7fljZD5RL6q8qnJ2T9AZDoW/4h2cNey6BUIk008S6zA9IPX3Y9vAKrq1+ceQOmIvbfdkUApuHxGggWJfVnKDjs7lqD39C6tROl1ZwPAQ/8Jm2nbvdsBH99eGUKs7T+ZXdFywYDyaica8/fs9lIWYuO4pWgXWsrJOZdob02V9ux17LAVzutv7rbmn83A75fot9DEPsrmM667YQ09kufibGnbCA1b46OIUKB6igy7+pG2x8OBUnN5y6pbsF6WMYwq7NyG/w8YGLuGi7r3e7TFUN+6tWU5aTtzzjNtLrm7Z/DR2s3tF6ban/ry3Nn/UfxzUHWDslU069l4vo+LfzwlsjaVFM9bonuorqhsB5ujJAZzRHaatKP83AUs4gIDFb+jqCp3g15XfeQDkhUsgNnU+2ZNdLqu9Dy/PqdLG7DWyTNx9QB4rCTdNzXhoXB79wS4rSdtniZ17EP/UrL3B5nZ6xSU1HVzOZbigUEHSmO8Sc8gq5U1tVUSVYXJXTTaGmzCfuDG7C815HGbjPOKMRjY7Wt7rn+dVXmaWD1nU6SJaDHw6UbsGUOlrAXaa8sCrbUtpK1f/83/7vPOGxn+MmvtTWZGq/hIICDyGWscCp7ohrnBIsSzdID1RBItcYVMIJNaUCmb0Aj3ClmLhSjO2ImYYa2BbrWxJ3m3KP3I12a6To7IkfvBWngWeZ8ooOm/stI1eLid1aOpSiQN2JS+X17jFv90vCU45/DgrVmWVqp8OqqECWZHKyOwSeC9wA3GOp06WxBmeJbi9QYq8At39fu7XwtZdU+WSR8AXqYNoyl7LVePe0HTRmY5+E9ByDVqlPsUuF3bH0+A1qJ4sLbjfrtjl3fWf2rh87BzalnZSLClAEXf+p3UGAjqpukNR5yX46ThVr987ej0dHnvLm0rfOVSJbCIAebG/fVzIGSEz7sy4pCU+k4wAdo0tjOFRMHE4VaXJgjQYKNWjTjTffTU1qFel1kZIkBsQq5NV366aYRkQDR7vTnFStabdK6PVyfmG3BNbBDfwGPJaqRvYYktIqqL/NUpa65ux2bclLuHyvhCTbCEcVxbDopffeNd/6MQEHZo/oztUpgajqOLYOdktgPxugV2OFE6o5uggLWuAVc+f55czZWuuOmy6edd2rf8mlyYgLgoTl7QAGFBYXC0vH/093fN4Fzzymo0frMpmd6cICDaxX8/8qz3aLQLrAATZUwleoY9w4+eTmvJ3ldFPqem6rj3km3WH77mz2zXui4QqUyzPj6IcdjIkGK7ty4ngXLFJYYAqkMBuT6QmTmyeSSUwMB+hakXYrnJyccXGKk08pOessNthS7vbsTn6bM+a79s3t54ex3Z6wOJfHhYUPvWWI93zr6w0jt99HN+OK+dlQc0cJSmn6ZerOA0EJECh2dU9gpQUIeXTPpjA7geJ0O1N8MlLY2Nrf7R4Xr3Jmd8jeu+X1hjOul0ORa+SgLonLCx/wAquP4TF31qGd22fc8nReYO/dlGddb8ffLDBDapT0ptKdjpckNxsCad2zdGl6RrCHY3UmpxjT7hT9Iqf6SvF5YKQwra5LLR62tb/dJdode+PzfrFdObYjBxpUABwnPuzF0xa8YVgMme9zm6vVgS1xs61xt9m276K9cda4Z4+nrsbPLDBxBOIZQG1Cv2BW58Jb1OOk9AIPLztvnnXP+QGked0acIonrvCVOpWmjECno2tLud6vm42ui7cv1M7xpaG04MKC5xYyF8v1aVneyYI31gB9r75vcjeY1RGz0Tejnqm27bx2zhqvWvLCv190rsFSoGDUPBXpJQ2TqEuiSIIKsZ0uFmzDGDkFc8zOuiBKONUGTgGXo0Co1JTa6krVIzMoTIy781e9TZOVI9AfsjeTZ9h9e7OMh34f70bkFVqnpabMTwuVKHx18KtGrvzIdzP0JhToF0qyovSLOakyD0ThUfjqyIYoNnaTwLYAxYqcwmnq74zmFKIgbQQKoGA8fbTfh36fwmA6iifPJNPSvuGNh/7QiQMud+RYwBtvvDd9T/+p8CmopDPtVh0okpvvMQ6IWOzY3U0CrwTt0cSniqMLAxYVZ6ACKJC7lCHJPkO86YPPPKkOHzpBrUsSoj/FfYGnwhsPMLIjWnr69Dlh/FN5lGQ8wyYou1U9qnqBknwTOMRiD1291ck7fB7UuRxjNm0Hd6Q4hShoYg1ryBqLNeyXbjxhZogLJ6X9oM5icnbGsoa1jVosq+nOHaozHdYe+hAbZOPku/XZXmc3K6UKOeoeg8PN0g+EijYsGbBG1rBYA3Xo4swQ/VUHmJlK+0FxTu0yeBhYk2Vq17Q/mWrB3Ak9UEBstog2c/Hd2sjf5M66qqJAzSFHEEZ0wwFiGY1luDiXxOFlvzpMbel/mI23xWJarM6TLlM/FIo+xMZYt7rrHf9MDg0gB9TQzmY1tTLQC9HG4opliDWscaSaC+P48pRl6pZ2Lu2CNVmOVjP38GUnShSl11N94NC79pldpwV93FDVXOkOAo0MxIHVXJFlQNawX09zW97R105/svS/xHJ0anPIJHa1h24Eto9bXHnXNuIBWjsuyEFNu9FNOXono8kyoruueJm97odLotY7Yh6Y9hfTsju1hXlsP0HdQ7yVjbFga7zzgs0pNlR7IzAY2uQa3fTuhmBloLNGWEO/Om5H4t2eT7AwF7O3W9p5WUJ7iupGgOa+ezNXlmkBdks32FBXr7rRjoVa0f9IWEMQvCBeyAV15J2fO8xmaZv0qqeaywPHQ7wVHQt2a7Hrpr17ApkBmjFQhQ3UYOjB2Bval2H/BfFCXLiTA853sN4JrOUJy2xUPQXFU7HuYzGDZRiL2X+/UN1gesJreiPNQBBeYAyiX4W5Nz39c8iR5WnLblUuKpONRwkmMVZQLFQsWA4CDwRboRuKGhgMJLkmueoHGfbHgKvj5UNQheSQ811zdNkP5p7aoaoOFaaetxsqYjnLMrCmDjTX3KUDg9VQDmZor/bPzk23yuW+Les5snd0Fjmgage1V/rBCJmQbWbimLo8BI4E2P6iUB1zYLiNzuHol9gf2jT9x0l13OrpMsVcmU+2nyPtPEJVL3ajW/MN8iyAfSxTkSaPFaU5OvDSaW/2B0qam/3JjifAg1rVX8zM57mwpDN7VEcyiX7BQZMPY2LycokuTTeE2LmB2DA/144Y2RuoNN3CVfuFiz+o2qnLAK/sL0+fndsh9ag62VO3KgdDYW6jBnn2rXZ0ze3lcr6gcVqIBcN+HEwhCim7aaIYe6rSqNqJtsPSj25pd6OxOzQPh+YmRJsQJ6AfFNR6E/b42Y8v3+/08nf97KeXhxGw9nKR9FTVAalmHmirqjqBifmqhRFiHMt29spyWYBdUh2GdjCQDAwJQyhtOlelW9rwBiqXAoEB8QwLm9rvuPLH77jxx9/4uAhOmxjnS0yYI2Fg+jwzc1li9qJU/SQDvtW8aD/UAaoI5oGpjYMOgw3QxUbXPrt8BDIDNHKgY1ZVT7RJrgkkKJT9EihEV3EujcWtxu7dtd2HG1GGr2p9lbHIwIoFjnCkvpK5m1JbbkrVOvFpJJekN1FVe1S54HAU+InGWrLAMZJlHF2ZLguwkwNqGBUYgmE3V+2N1J6bbtm1gHNAPMPu/ZVdP1aWNqHHxtqEh4QYLLHKY8Fgj0hg9iqz9b7U9JkJn/bcVdmhyjKfIAIVcOSIijm5Y1dzbTmdH8CQ4vXz0taIgQQGSUZHoZBGdVR6qc7FI55257rSrKGX6zofxcgS7ZI0FqzhjjOXme1PpaZOS/i9eSydpEMd6H95UYRTfuIR52w/dgxmWQtsCrBtpeYwHCzX5JpE90ShKk5CVZMqJCks/qux6+PKV+7luk6hRtx1w5cM6d5YKokwd53Z/lxmj3lkd+6oqmMT60BUxILDVjFOzLbftLwIZP0emfxqd3DVDvsDIeWk7Jdu2UZMqUvrxtKPIbbkqpNCycQShpiZ8GknMGCPBCX8l/U06WQPdasDpoMhJDgwxoloHtsHsswFTj+2Gx818BiMDOFG9MfeTVtQpKM66qt0gl5yGE+0IFOEq6Me8Bagj/UceVzE77gyfvTPqqrGPPKkU1VVZoPZCUJScMRaG+NBEb+z7D/LtHlkyevnZOpeCQPVqPgkKKHs324N1cxelvptwHpBpigZntDjwdLHY/M3/I0/GdWspwuiLdNq9oNb5KnA4GKiZ1gsuvyI0roI8SUO3GNCDN0Eo8k1jIYbctuhEMrB/K9r0Qb5mOs14iqp4IAcsOAx4EsEkR/9hx/8pexWVbP2stOdDaajUXWza6zAl5G9MyvgS730mzli+MYZXAkjVDCyC9dOrjB6cSrROha+buTKOIkMFBw4xGJpfQKPKVwlEf/XH7tzuKpcPHvMXhw2VMQKMXx7L7vem2Ml4JX/+fPJMdR1To2hYBDt0A4JRSBXVXar2CbANfdjo9fjlgwBpw5yR7oFj8VzqqIQ1/unJ0C11lMcjjRVzpTERN17O/DtZFbG2HSIIY/BCSqukCvVkejG4Aa1E1W6PdVYZt1eghsOXO5o13o4QdVJnTDW8tKbB2K3msz1NIGoN7CViDwitWeFfHnTlwIidTnkYJAhopBc017xRYfEQN1wautxAtSWiXGvR+q2rmcVOKegKbnFAhZOUHWWoY3x2VEuetq5LgihblrFxtDtXk4rAysF4R8oERNVoAZCIQz90k/KCAoKW6PBOX5hptq7+fTxk+LUKQaKIxOtHDl5FRDAcivdE8Pw8odVd6/UE5h7q4LoV9Wrc0JUfoMH0hKsnHGoXgzx7I74IiQY2oEh0JwFVdF/ItzsbSbszVi1frS4FxWnpj+1wsxFmF6hvkQtEIKn4okio5FYSiyusfA3NA4jFweLNZXCgMXDUf4wmHtKVd0K6wCzEwhC3WA4gXgRdVlJBZpRdTWiH74IlG7S5KqtG7zW2QHCTi71UkLCZDpSRa689y23Ye461DrQegJu6SfM/xq7vsBH2rShUA7+7Kfj/7/gaCETy9HALcLIlVKgOSvqr/Zsu8kj45yCgo64KkGugXFLBpWoRhSJL3qJP3bL8o+5AqPezJyHX/QuP/8tlgsXj5v88b/xEj8Z8jyn9VgGM32RAMwDs5n2p8NRVTetknQCNWe3mtwri8/s6yJQEgxGOXgNpNWN/jUobTXbCHy/y8vPfT0W15Ib/NQqbHsMc9eCi7D86E1+8yU8lnYXIChh+jKzb5i96EZEVyGGEiIVZaWNg8QYFdBYUJJxFYXbFUo3UYbSz01bEvi5b1VjjzxxVCUsmF6F+mnwdNclWHML1AvAQs5qBoYTn+gPYjOf4XiEngIxFBSRyMobO8oLBB1kcEUkA9IOuV1jt9KhDJS+ArRgXaSsB74kOcnFAo83s3cZeF07U3c+TYRQt5tz7l/ylGKVZyUWKdkZVZLIlXBDaW+xWyTVo5DUNjgAVgfrAvBhAJvAGjwG6hdh6jTjpv15aB1KU1W3ClB6WRxKZkV+eV98KSimuFEMBkKGGJ0B1XALo3qUoOoIq4d1jKfKUwYDbxR/ZMtjxnqio0FI4HZr+HZBGQVXJqS0wiLFK5nc6nYbEaKuUdoyeleFPUpXA9AGVq9dB3iiD26Z88tleUHVw9RV8uXnAbNhHgmCuNXtccbtdCun+imn97TCrNShiLwTVAiaIUiabpFok6rOkGpQ8G1g7XRXh++/lIEJayyKvj/iJcLW58xnR3gCTNIQRHTjCidS3lpJIqzcmwm3JCNGVcnQGwlywy3X8AVu0dbNwVDVUYfatddd/K7v69d6/MdmzmTCBJxz6n5TYx1+7tvxNLuBCAmqaK49xIQCKycr+Y9OApkCig43khgSbZJbohpRqOqhbtqyDrXrQPubPxkRwEI2MbExzBkZ2zgMh+exaCPEh8QGiiqaRXiQlX3LoUhQOqpoRkQZEUpSDhYJCmoHZX8d6q69/2t+txO7TTOZMOm5Xs/mubkgcye6EVV1q5ue64H23mxIlsFKH2ZkvkNFEyMSRCiutwhFco1uQdXOB1U9rAu6C+b3u2aGHNVsnZ4bWcv7rUOXpiH5ECnVniqC3sWQycofOf0s8EJTIpFbuEp0M5LcQvUoxKdOdFenXZd0oxl2rp3LjmWZfgXfv9DaWi/1FTz5Jgip2+Pkdvt0S5GI4WWz8pnVUK5MYiLdDZDMaCORiia3ULqF6lEFVdoP+qvTXZewa7d7ONVsrLg1b4u5+0zQ4ilKeiISkfxVChqgu4vrWYzV8c0KuiYio0hcE8lIBYlKVGkLVR1y01bBW6e7Ot11JJ5hz2EzPnZMENb6uN7URWbLQ3BPEAgivie2RprbWAVlCLr6Zlk1A7gQyF7rPfnHkkQiFcgoSaItqCahyokqbIO97ursLzAqjh0bHwPff8S7fLnxVFwYbSDyOIlsjdst33yV0AC9jq2LrKYP/Nr4l2VZ5lVRBSXrJUhuqFuSTRkLXmL/BcF6O9Rde5j58NssL7/F0/jBH/ia4ktuWYW5ZSOYQHLKTKdEG/SJVNlQtOdUVWw0hjti3WB1/WyvHMGOF0Wh44IxGFVFJHALCgaLYe0wVtO+rWO7q4P88I/xw38ENbnaPNB5dCOPk9VDEYsO0LfSU0Wr2q70PqutwEeBXQH2cqyqOkZVFU3qFoFKkrkwWAZWjyuW9g3rkm5j6TgoiPggYQNVHW+oqo4FvQxg521ZhQU7JHCmKAaqxVi119MRUWmpgsWYWAMWgqG78Ka7LjBdmqYf+UDkjKI61o3BeKwq6EwMh1mdd/2+viuyNQH6oDoeq46zQXGLJCmJBAvW0I6lu7SjaRdv9tfekwffQ9yciUJ1vDEeqOp/ErRmsXvoDqu1QGYIG0V2OJAZDrNjw2xMcvsmktw0YVoYSztY2qUdnf7b6hxfF93wPZA4Jb4x9m9lrAMdDEQ6FKKN57OKv9STHroWwIJA9mRQDHRc6De5pxKSW8gwsabBwoClvxgHum9YB46HD4GonBK5++YrHagOxoMAPRVr4fPt7rrG6i6QXSvp2sBaEcgyjhWD8fieXO/f3G7fhNxu8bl2WsZkMfSX/hqH2reLlCdKQ8gpIkn+hnxTjHUwCFBGYE0LsKGPyKr/vVuS+SC3PrP8Y3/Fx2PHjh7TMWo5gRXB4svB1H1I6a4xm3bZHevIwfREN+QERVEFcjV459UKsU2Igewf/n6b7P+XP7N8MxiMtRjrwMYErPUiWJOHYDJhWCaG1dldugPrkPQQchI9j/a8bigYj1YFAXFSzODfxH7j47GbVx9kx2Z9eU/jwWA8Hgwqa22F7U+mzy0mpgELA1/u9BcGcqCNkyAEVXSDQhWvtneiEOKiKEYutMevsT/5U37hY59PhNKoQHY+lDk6CEgMxtbGOASHrcaakzH5UjsNTCxDu/YOrlq1pBNtVIjQdVQLHVuvtvcFYnROiLH1eXGO/c3fFO0cLQ1kA7/B4OjRhz1Y2UfiIPbzaTI/h7lMGJjaseyvI23sBiHCV6GFaqHjAjUTUeyPiUlL7eHb7I+eL7A+QH0C2cJASSxUIrJ7JFsd5JH4g8xpmsM0YS587uBgNYeXNog2Qb6SuKsWOi5EZr0vEIvtKwJpCvuvn70m9Q3RqBh+ifFSVfVIm1U155yv5vS5icmENeYOxiQT9x7RDeKMO0ningHj4qgWAboVmxniWMj+7befnh/PuWfrmZZC/BhD5xjPXVV2/kFfv85pvo45mUyY8Pna6Q4HNwGxPi0RkpVI7rnnWFFogD4GaG2A5ky1h9PYH/41dl61/sF/Ldp0xaNOeGzD6qC1la0s1lJZbIoFLICBxSQzBxCCO5G7xA5sUYI/v3vTuxuHHha94jvPv/qfd502nfddhGgSE2EbO1TWVpaDJCos2BYwDVYt/RxbEblL1jd9pzb3McQC2L2ZU9seF31n+1Vs8rgoaCXQMXa0ionC1lbVpqWyzlosFqiwCSaD1Yk2nZVYiXuu9yT3VtDD3y6wUVrfzXfOX970/0C4/d/Komgp0DSGBjEex2ZlK6yt8iP5odwCFizDheGOrMh1Jesb99w3SQgcEMWuwKQtttc9Y7/+hX09C81elFQSor4Q9QRqxZAUEwFrKzYrLBZnscBrs5o0VmTInXvkft+kfuPnA88f5PHf+tme+cAthq9iKqPx2FSLHVUFKgtRUSA1hnyVxVJhHRZMnGNvRZbIyn2jYuPrQ/J+4/0/+vDH6+/1XcyXN42DdTrFotFTxSQLkSiQKFBUFCVjiP4+rLMuzwOua6Nuk5L/4kGyN35t/H7gxzZ8+8G+Z3+378q+qGkRmSESgoHC0hIfjyQIFNposdF0o9mmjTdp9EdsBD/p7d/ZptRGzabVm1Q+UPEzHil9oPhhKHmU+KPkfaYlP92P9/8qDAA=",tired:"UklGRhpFAABXRUJQVlA4TA1FAAAv/8A/EAm5jSRJkgSPCC5Kf4Urs3rvpSP6PwH8L9p226IlebJtkCTaLQ8eernFLSjJF3qJ6kDuxfvgBjJvkpbxkrRotK0PR5IWsB6TKDl9UkkCSIIEQB+agI8kNYD7QQlgX7mwcKUlYctgF/uBcWB0P6htbbP6oi+S2iERSJWtD47tQUh6yiBQAS1tz5IrUFXtgieURJJtq3LDcl4iUdtVMsADVwDbUsJs2x9cDncu+2wMNceSYgmO74ULtbakqpwvEAiyJME5PzBLCpxfEDiH33vBuG0jR+y/7Q2emQtvBW3bSN57xx/pIBhkG2lvUn+qM/n+TwD9RV0XqB8gnEAowQUhA8UgBIgIwwbiBiUggIANAQQQ7ghEAGEBEYgiAhGw21Ir6MUdB01/GCW4amRtRMR6eD8aybXl6nDQNpIkJeHPenp67iEQERPA3/vjzPYplspaRXl0k1h1qxIXYiuPxGa1FC9oFV47ePWIU7H8BC7kecARsAA7cmBllVVQZdWK0vIwTScAQSpLgEZZgagyq4xDgIh8cJAvNq6q3tQN7DxJL1qrGFMvvcyeh+PCPaDleeN+SMtBtgqHaioge9McTrRXN/ldVD7vH+qJtW3atk15AuY5RDZS5/nLzuG6n6fe7pQlhinE0W/jcoQWLP1SiMhuFU8VUltKq2gDuxsMvQoIPwW/lFseODqQQtWrg6gNHBkOTgUMFt/4jxHwiGHctpEjArPhedt/fVdCvtvAtpEkRW3cPTOH/aHy/8EYTmvbdqJDBolLbeApgYWlAspCgcrZUgEVxEl2GvisNQF85P9ft1uX8guuYAU7ONKy293dO+seQGcuaWfdWU/gmUC7MQT31gx3d2nX42cFK9jBH/3/77U3915r7Yx65YQuoTs7xJmC7Qy5qR7FH8kYQBP2HKD0mQDZKRsCEzkjwLnz7gFcIZpeOIyAIoR8I1fKEE6GQ3SqngxPiewawCHrugfAt4rM7UQ9AdzZMTGRXrhFuqrI1xiw+JcxBpsCRAsndlJCj7tI+WYwCWfjsKtO2PmTIl/cHX5MgOLGBkFG6MRnFE/VRbpS3O8J7AjLKUmubau2MshZ4d3kC+40wJ0izaMhFKFGE34Vd7f3Etyd+5J9cmk723Zsc87ku5J5ZqYYs7Zt2/aibbsdY63aALsbYNsa1B0bv//7T86kFLBtO91IT86JkyIno7qNRuXMbu2mXQxOu7Zt27Zta2zUa9e2bQftBGh1/++5ZMt5wQILFChQoEBLU6ClOaGlOaEln3wmOHtyhs42jJcQLyBCw5yzPcHZk+MJDRo0KFCWGhQosMBia1X13t06B39vwuECss0Nc86p+Stt6EgfZ5tlb7qhA8thyRcx8QKcbTganm5gw4lskNFLnfMrTYTOcd+C03K8hZwja6mhIy3qh06i7w38pHMRzjbMZt6+ASPTo5daLR3YzHkhJ2SU03MJRqa+gGNYZN9CI6cNnZo6Iutx4mnCplvTuKSNLPMxTH/kwPKDjVzIiWaYc0CpkDNe0ruhl3SY9TrbTXdLRQ0HUXYkW7Ud1dUp6y7pLclbelt6e/DAzMxDxmbG/+hpf0J/BDNzD5mZyewzeLAH29KyXEeXjiTZqm2n472KeG0sYxsfHnz+YmamAcjUMHBoMpmZmVn6jNvYxjJaP+DKAkCweR8dj9aUzKrtdsxY27Zt6ybgDZJ/7v/78Bd/caumZZz51mDAVEqbILViVQu+DYZWGluia9A2aBrEn7iRJt4G7wauCQsNCxvMNsw1zDQZaRzfJOOTDDz9Y8NYw9ILmjdsTFN+ykMEPzOWo8G+ieETrBsENYY1SA0qLUKyARZbAE0wAk3cG4w36Wroa2hv6GjScitpvn2H3gbPC40v/maa1KriGmIboxsjW3A0GDOlPQb2S13AIBBGBE3mmjQ11DZUN62yoaJh/IXB13PjRtWH3jkqaoPkickbnjrBsqGwl2lPYhNAXkHA0M1jzBCtIIRostykveHvJn9s5Pf2Yk1Ng/uB7g3TNOETP63oNuBszGxMbfTL3Ev7IdkzOsO8M9DFWLAchFWEiHUjk01+a1I2SdEn20J1w/KD2Tc5n+Z/R+U1bmvMnRiQmfsc9nLoUh8Y+qwP841gsa9dGIQVQiBaBU1D0wY2KJzkyKZysmHyQesLz6etm5Tc1NkNGU2pM3Mv94McPXUDrpgN86ETs6G14MygdQjzWIOIeNTEtZHyCXturbQDDYMPTl94/qBpQkFTF/0WTSkzc5/ZbYjsgz2DPugw4ApBa8AwDwNhOQheFR5NIGJMGhvxtEp5k+9abbGvYeJB6OudXhOfWvzsnHhFo9yUbiK5UdhnTzl6Dj0ZuqEbDy8HvqRyII7pJOYh/IisTzxpstDkQKt8+fFW9im86f6cb3T+YGDjVY1XTwxviry0z7FPHvYcHfrIyCvL54UjbyFiPKYnk5ieIKa/MAjxamjViGhaZwaVM7mWQef3x3yj83sTJtzWeM5fdpm5T5tISu9OH5I+ZB+WXwfOFwQH4lgGJ+YhxtjSeoh4NHsPGejJQCmDpu4/ef+PvajtTd37vV8eL/Pd5X6kvdFzkJ2hGxa7A38mwObEp2mMhyDGEzoIUREXZpp04NE+KDzMmJFrHzh+ns3L789r4aGmIifFZeb+4V6O7B52HtIZnRzmnYOvY/PT9MwEJ+Y5xDgpIij0nHpPGbzaodMfq+3x0wc8ULz/x1/UeZN6fFIbLjMve757etilTSAZOjk6hqRj8MWFyizDeAThmMUYhBKSimxAB9aqNTbtqY8148dXHhy+wRf3ntniM5OKu8y83Gd/mK7S3mDYw1ViQMfgi2P3mG5kmMYR0yDMCAoxU7TeaFpF0x5uOPaA8I3OH4yZ+PKkcps+MluKzJ4PXaW9gYdd0gcMdPNxw+OmMWRwBGIMhJlABU8i/tqmFbbKvQ1VDwBf75s7pYnXTSrrMvM/yez50D5zj8zsiW7AoFM4X8baOTW7+AnhQBBjEEQk6kk8ab15N9qHT7U8er/7zicUmxouTzy3UZnHl2TPtJcdyT6hG0ipW/z6cv2o8coh8DmMIXCCJxIRsX3yZKMN3+nIH2s2U3Ff+/oWj9knXtLU6suX9v2yZ9rLTqbcm3ckDB3Fl5qcVYZpFbKFODIj+DSGaBEiYvtaU2ta85IvZbbt/vWdT9OFDc9sTMxjZvZMe3lFkpZ7MsyzW/xyPDCzeS7wacyAT2IMwTZEPMn84Sdu+3Znv4v3qa9vYejE/Kb0x9znPlMf2UmZ+kKmeWJ0i18ee/Zk5sycQGY+EWMIbMOTzPxTG/M/vn1C7ksbJDbEHHOvo2d20pmVaZ7DvFv88hHjUs4gk0MQOClB2GZKjTENifefL3xjmn5iTqN/7nOfmT11klxKrNKZ3eKNjxjv5BDkGIMtMVJm/u4bZP+NOll/wHy9bx60taqfjt28szdPTAFSkensPhZuPDwbsX2GcE3wORGEkiNT5hsF/5jz/0DZFJaGsMxjz3x3+UIp6CMxkj47w/zLo2MdF0/MD7E+giMTQU5xKBPCNrTcRyZuatF3P0X2R+hpsz+EHNB9zHAm0WcnOJNw7M6chRDOUadko+8fdL/4Jk1T/hwTlOZdh1rtB8ldNF4aXw+K8RDbMT3E9OzkGD/trEtqUDbY3mkW5X3hzinULQTvD2TPQ1r8PklGTxjQvX/MYzfm4VifWeAQZxHI5PBw5MOGkKegvg+01dI0SnJPusueIAf6c/H1kJgnNmMa446cYZoD5wEMDA2mD6Jpvnl3RpQ/BnSd5KDbTAb0YbkXD41pbMY01mfIgEMGDhzE+Pl5hljO/+h/fOPaqNhEpUvLXdc1NSQM86ulx7eYxmYgtuMYM+DMnElMP+GcMxnw//8xp3zT2hCvhI7eLbexnDmgDzd66J2eJcbYDMRmzIOz4Ex84hjjDMgxH/jvf0MlvmFPDXhadAcvyyw6vB8Y3peshq2GrFVZa+gHmpSZzKdY2tO4HGOMafeJ8XmsY5oY/bCVi3LoB1ldlIaOSddk3mWeWKAsQroTAToSMbhO4MQ0GlwTvfes9qctNZnt0LwQyqIf2q4JyxVHwlaaHBVqBAl1iK7hbfTbepAY8ZdFYox1ELsxJrbVG8WbqO2J3g8pJEEb0iKxn3Ir4lYmcxNJG4gISI4k2GBuo5buUU+9wPV+iJfNMwDXE56q2qFFWw4xXECUBNJUR/rh7fyzLRMAg96LaSwDsY4xdr0A3nidnihk0iUyIlEBCOgCn+hOR+XgEemOZUARjDF2nzEfvN+XhOue9GKTHmH+6lXVgh2VvYPe3s4VOxJitEFqA4gE8kfacDiMyDE/Y3zGfsxjjN1+Bg/c68byZBHkqoQGgDaHOZM7nZSHPYvFGYGEERE4h4PY7Zr0vHgvamiNM7Zrvip7st6eqmKNUdPmIgkEFKkADtcCEY9exTT2YxljrPOMbhjhnyyaSfkMCtIQEiSqg0fxiPfLwrSkiAh3G4sTWu9BG9T/guZF72DvUI9DTWqnNhd5K/AMFpgfrQY45hgTywyxfB7EOk3T0V+oWVFTn1BhQDKgBUIiBXUpD3s3HvF28SxPhBBNPBup/+b0of2G6SACMV1nq3eah0MNPYQTuYLEoIAoK8x6jL/lIW4oxtgPfYbQJzZj3hfqUabwFViBIsZgSwshpZy0UPAdPgXqjIzMNJl6w/6NmZPPf9QugtkfvyZY6/RlH4T/BiiFBAI89BUAN4Ye28lFXyLgepEYY5nJOkis09b16C/vsM8kgOtJGNoSWmhJITElff4L8A1ehqkDsWwaEG94/RnZ75vSMN/wnwgddAKsoBdYuYBoIHKBwDNy4HGB1HbUMlsOpMWNOgJDm5jGtMV+EM4sGkWViltdSFF/vsM/yENu0GYYcKEF2mSYMwG2fEEeUooNx0kSTf79Be4lTUpCjC9lXgX0mnwLQwEEAu938EQjQmhT5ssjlkvmLCBq4Id1eiZQs07MOHgat5CPHodN/1yZMJflYe9ub+dl9FTkASegFYkGY6i4+c+hjR8h4m+8hzTtj68d7kSjtlUHYE0/JILIQeB9dCMicdwCdBH7fblbmhYpMbJ+MiSWgdiPeUwjYot8T+Mmjev9O+ROZ5cn68uRKD2AwUKGYNNZgxkYpOalxeJwZgtNJhv+vGe0jQU9TavaRRBCt1hsUACROo47inm2RWvz3hYYc4zP9q1pu4xUcuyxjv0gMY8xGoqIBIcbL5Sw3b7QyvqyNcl7PBr4rF/d+jSnunbWwMQAijRkDOMMnUQ8aVL14VT3PaLBu8H+CIGndVk/2LMNEYORnfFzzVt75n2pzTNSTJHUpiQ2nCHGRmwnWixjjGWIpys2/U5wYIC0mWtzLeRQ4F4tfnARo9XOMIBAepkFdx/RZP8r94apOLqR+UdL81DED/cyRGNdH8fPtejtdmla9IjhHOOW1Ia2REhIA9HEOuisxrgQy51NC1d/8+mEWl87ovMgNvOOrNRyk3fQ4uzTEQ3AQDCX5BeJ2O1iPgmhyXzD0XvCpz8wt6XJn7sIj6LDbyjYDPJWeyExXECMf/5AnvZZxNBGztKGNmwmpVZiaBtjHYh5TXoVCHoixPhfjEt5V+74aDE6T6t8s5x1hbudxcJsixFqGhIJwtMHw09lWI4xIp78mB/OAy33gIaVjXzzJB4Fd9q6+yCH5ILohgyeXbK2zyLENpIibUloN0OScoIGTr6IdSD2o2dxcRjxNVJ/JC4PbQZE70Y7PtbRRZSr/Bfs32IHDtjTRSJDRYqPfgjiLD4JFRFNvvkpT7w7xcGNjAQBRdXFAH/2xkS0CJUM/9jTh+Tq4ehXV+yCz/BHrFZYBbGOB8Z+JqdtTh3yJE+15lRS11nKczHop0tu77JlaEhUXHcrAA2FTlSEaDKy0Q487xrGNrJro/EkIoKoujD36nosuDA2HBCC/JpPbRWuBnauXCCE7bqFINaBhN4I9KpsJ1F45CRPefI4T6lDSwoBiLAAzEmIQEoECPuJhQlahsY6omm7/orn20Y+2ohXq2AlnBmAW6WYwk4EEmk3frh+BcOV4MQJN4o17QdiPy6ujiQxFlqXWst1PXasZimjIRERXBUYDKJMre5GDDtkEhXRNM9GPnyeNVS1aiWvRUSs5l2HwD5v84Y0Hhk4gJMBo1+JPsQr0aLMV3xlFbR1DeXhiXmhaB3quqzHx6WCmLKuNUBKpARhEbidMHCOYxnxpEnp9/P82uD11yJCiCAE0LMdyDGNsBMjZUi9hukPIEdHJyyGrIqAcCaBZHWxH2AaFIrfrNbKdcq0VJJgEzZ1fq2JKUEKOa1eNdGZyIB5sRXxpMnrz6tPvaed+FteexSPwpldB0u5vY80PjkCKPPJ0SvArhsYhkBsrngLgwd3DbXKpYRDBhTFq8e1ggRBtEDbhrRyIV4QlFeiTeF73amDNrK4jSdNKj6cOvE8emUTXnotIjwiuBDopIOlTSPs1DuonC3/YdChW+7wO25l8dMyGbLhal+Zf8bZRfFqQUoICJArl+71xdKIlEglrR7TbJN8ZmcrIpq89MrzZ9pywK4mja898iiEM7tgn8eSoxqfHAFJWvnH1irUGTpCZzVt05X6WsQY71K1kUni1BkU5VWSyAkMCihXF+PwL21GyqtN2hRuR9zuFnBqUhS2EU1r+HB22PW8uakDx7c1C4+cWU5rsgY82CbaJG9DfK4DefkrY/rloW36ywCPjiYboVs2LvYQdLWvEy/OzNWIPts85W6pPFdkx0b0KebuFbG6SiBimmxJswwkbjpR7jVNZwavbUsRInDtsbl9v61MoMzVhhi7bLfKbdw6xhJkcZuXZTIk6MnVGGOdC7QY2zxSM5y85m4+/JWOYjTyAH70VAo0MlEoNHv6h0J3niDXdkhse6KJR+ZdcpLFSkWNoIU43p+Wd9myLpoOGj1EL65nyMZHfE5omcjZsUddVwe9xMgOZsC90JgHBVukWQeOXntiZNBQBo9uS5MQQVDKNfY9/IRN5QGea39u54izhqJs3vixyJBsBJ6upleZJDuhJ2O8qrheM+3i9dd/6g5bjNF89OYOKfojeWOYiPlRUGiWgdEMGj4xOiCwPZF4RNAdVyu1Pv/5CXnetsS4YG2BjZio5h7Gm0ajfNxMdmuyH2ghxtv6GHXUZ+zUC8Q+4tzIjyLge4ojDHkOkgJDmmUgcEJk0FQGt23PJAlE31GusVrFoGUw/mxIbP6kjbfCjR89y5CNZIhexLIXmdROTNPwaVrqmCmORtffygrgMA8cQSDD8pEoNMvg1m9xInSsAh3U90QTJiIIVij5/M5JhECMP4QxKNXD9KbR5rN49FnMYx3T4By0z55paDTy2vHo485ov+FDnIs4HN4vKyBDUo4waZbB33Nw8ATIoIuX257N3pNk3qOrNWFV8AI2gfEvGregqQ3ckxs/ZoFk4zkJPcvssX8GmEfPtDF+qOTYqkhirBcMKRK9xztWIE3bLyhms//0Qz/etLKLOPGazMt95kSZl2s/D4Sg5TtVAClPONGTtvllt1yNx/akVsc80GJ/zdNUxVG1fhSfbt6EKIiCo2quP5R52XjN25okfrzN19+dTYW/lLKrom53sUqnPWAToP0r4xYokqS4zVsN8wzJRibT3sowz2o9obPTsqTH7wMxjn4hEBGwBpkkyHDwMLMx/MtZ4fx4LXXFsecbpel3SHjUOAjQxvhXIIJcUbTxZ8ENX5NAbMaYyTSzB2ZHJtEbUuXjx8dUG2P8DxF8i2/N/vEQw24YMi8br/hwX/jHPNNUyi9dZu7Ny7ia79Euhvfedy3aCFK4Nr/R6Nk0xt4I2iOzkxl6EQu9an6zNdOxhJ3RPKT1dALjHtGN6JtE/gN6dSDJbJT/vsz+aM/oK2jUpXkWekhSv7rFdne9t2vq638RiDavUbKNt6Hga4gxriY7mdWsbZbdTIRecFTHevwSxDGLjoCn6Kq93+iWiNOu50PZlO7NEX+0qbzopX2+UVr8f7Qzb1Wa8D3KNX/5mr88Z8s+XxCbVLKi3fg+PO/hwZm0ZVtnpmWRBwTOit9szfe5zJOI+x2LjHN9YuR2xy49IgaXB2TmG5IP9vX+mbauMeOYmXuZFG5Jov/b34Ef9SHXnOzY9LBrLkkMruRJMtxQvZFJdh6YWWzWYuxZzAONRqU65nFTKcazjzk7/JU1hXbrNrxyltmkd4Ixe+PCv884H2tTyn/RXjmzbadXPrs87Oy0gHb2b3Wx7E+XPO7s9A0Fm8hyGX8Ou9Ek1smQ6NXTNDbb9pmRK/PKzMdtmect//v1lOEd1Ole0WotQB4V2zKUdzJzCm2ZIZHkf33joo/VyrNfknu5VEOurme4vv0ltBHeamdxaxUiwf9bnCGvC7HZk4f2ZD+ZJNCzzC5nvnqdqI0eW5jBa3/ikOwGbp4z7JspiWM+AqcqG88+V9/oj2n+EzOOl5n7MStjWdO6kMNIScSYk9jNxjQTjUyyFR81HlukkHa1s9PppCjnpmxpoSQsrdML6kBV/j134H+epjKvUb1XVCZqOOV6aaQh5TOm8TLPEOsMbTN2e7bMXjJJZucRvZDcZANIIutwMpZQkli3hhpCnSJ/7A1zz1OL245yLy3fMLMa5CBJktsYDi9Xf2vMqs0z2W1XEzTxnmdhZ3hEina2TIkNt+2iMiduP0fvPxW5xzxK8zIWaTV/CCNfL9wS5zbNkFX8QHTP9Gw/HhkPTSa1WA6MpCjjbJFE1LCGXpSxKvPPf1tdwvn56B+JbgzIlF0majBYGRLD8g0xvSHQt+kPgZ4kkywaMbbsrTur46HHfAwJxWR6LqVEHKYKPZvWId/ty2nR52cTncd01+d4SYyV2UCa3DcxD24Xf5j2QCPeP5llQ5NrDBFBkcBStAQQqVGm31v3DCkbnOdnYuZlP+7lLI2/njObXzOwJsF9v3UDbi2QWd8y5MePQRO02OxVnlcs7D+E3RhjF42SaJAYTFWlJ7SxUGND5rn5eqYbVQ0plak8uK/DYstQMTTtkZnpDXYMlhvRmZXunbChuovnIlthUYkEqUzbuuweZDamfFm/q87LB/k6KarRP1NRhZq9Vq5WrKAdkCBBKIfEa5JPXmIzbkgg0gYS86D7mjz787CSBCT7bV0TivzdP4hdIs9LY/Ixi5f1C7UoK1aLrcsZdCDkNzhI9BG8bjoBFxOCtCoX22mcJ7QDiIXqWXCQD4KabWbKn+a8TExKmWqoQeE123UMbjqG6iaWgXDMAwR8YqPRk8zWYd3yLAdn0sNRdmeQBr6j6UmXaVEzmdmQdF4a4o+ZvbznCgcOoMENsXFnNR0VhnlOpxPoWdDD1dhg1HNgshm5A8oBqLLbs/3Mxvhz8vX+eFJqtOReUrVTO2XFimPdBgfFLcONQGw+shiSwsWkJ+tcSG9UUWf0jqxqICRQSgNULaqsa5Ec/+1nIJ2PW7riJgpZzq7ZuiyvHM3RkL9vf2XRZMdqGpyIedL3ff/mRmMV5Dt9kOVf4uiipPkiS1tscQ1yaJJJi/0WEHuDHI5lOWJvDvIdXu3jmaW8WqVqoDtnEnp29tGLbflCe8G5ZEsbbHHaaOP3UlWFHooMVUemBmFi3PmYylgy1dDGmrwGViurtUe5V8W9FrEmuKTrnux9W6uy4xga7uF36Of9us0fldtfim/yUh+/dFGqqpa2yMM+jsU11rR1904j9Cn9UTzR4iVvpy69kBmb3+wV+OIXi29zozi96m5jGcupA9bv8E4Xb+P5c/5wX5ZOdQwH9pRHfHigjdXmTaHaWGRmY+z5mBh9TM/ynqxLg867Bz3e07b8j7zg5jRsZyrfdqWVKx0eE8IBwjwYbmZWv9LP/0nNdXklW/5Dnujt5eDZdsHA1otetAFEq3s35c08dcq9voh+oCzzLq2D8i96spUQswu+hXZAPIv+SFTX9TP2sBzSJctqD5iV0+1O2Ld6Y09OTzQ0zzF3N9Uo0zw2RJ+PhsiUclKT/RWHYZnweIu28o80GSBtl2VX1hVovXOAA/DjYhYreMD5PsNZwuGVIZKVfOHHe7p9mguG1kNP2tDC+oM83vPn3OuTaKT8lLa7su1wnQMuttBuCI10gZr6/F/ucanhPeXltnL9zbey2A7dbHjA0wtvhO5GQSbZGHku3rAxTdmK9XmURdms1cp5vONQw/doXCZM8zLPy0Dy5p3JCY+7sAAHHudr8wmcPxuaVKOHvIOXBQwbFujRtKi/9/KF5YleX5r3JM1KlWUOFZDgYgu7DBQugEFtO+d7aL8mgsoz03wq7C201hsJx1oouykbHN+uLuV5+PinCG40oCj4PsO6oDzmsEPVXDOpVKrUpojWOAdOOOdHIPA4MO+aKwyIPYvcYQn4YjcjhsdVM5on+3h6UGH5jKKaluxAY2VILQTiYbh5Fe/AjYx6dM3VQMxniMFVyVOprdczFBSqkCYaP7xRwedhGnUcE17W92TxulY8nr//HQqpoMDUEp01v93MnDczJ/qCw+Od2VFFDwIBrIYoonMf/QJgA5dNsT9IfeSPcJkwEzkqGXQv9spzmaO1JBKERYeNsD6aPWBVUQAo5KYi4fhoeKDNq+wWUsqmHOdhgi3lUd4btVMKZ959B+cnTAoKjKGnVwJXYuasseECwXmctzW1J6vtNENjsUVZszm2m1k3lzDYWluMokC7MoY73uWdCt59maDtCDgfna/r53in/xMhmJYSRl/i7cU867Z5DUU1KWX+0eehRUsVvGZtfqNOTvAe721iosBsJ0YPyK+EHal2tVlTuy4WML9z/lBt92pypYRa4Oso7GC4piqwgbhq0B+ksanYNZppMwyeq2+xaHEwlX1mZZvorOC8r08eieXJ6vQbDaClzIUwzOo4pKEKZbchTbCch1ZYMlP6iYJ7gjI3h7nPJlQUNNOmwoHHo9OHmn3ClYimtjCUEO1oxOGIwyEvWAihIFDEEjVxvoChcb2IoPlZIYdMsLoEDCKM4nMtmNzKbcltHtYZ1Ar1Dzocy71i+oiNJuStWnKQOeO/X/8yRM9g1XcoY6myzg0izkNDEJXuslFu2u2XDmBg81m6Hk2PtisRGJ7l+ujy+DU/yN7ih5k36VKuE3t/4jv8z/95pU2EYsQAgf0kK4oXWNwgQ+z7pSJCfORTjcPNvpY0CwxfT2XNPO7zgxyEfcS82YvPAYm95/gz3+lN8U+/0xv5tR9VeDIi3hJdwN4VTbNltzJAjJEDx/WUTAw+Dw2hmVA1u9u00TQY8vuPxPRrIYHDyun0aJWV60uOkQhgFKBWxJWO9N7jva1CbndWpkOUKy1gfOzzo3iixZAkYEdRkjy6Tj+ORAzrdlWxE7seFwIzsNOFf4GDNNY99oseHGV+9XPwJ040W24U9NDmt4HB0pE2PxvvF7Fu4Yi85hi9i+AdCErkIoQwdHdyuMnBo0YauAwDwmZoHIn2GyVaUGqFHI5rYhS9i7CqYOdCXBAGHWZ/63GtzN0CfgOlV9ul0Xwbmve7vXWcuVGVS/Mb3T8bd5sLwp0envYQAqrUioRr6aFmuIA8zNeZd/7qKx+YLoJ0bIGbfjHqF2PDJyRriuB3PEMD0UOcYZgeMZWDnQH4Ab+im6BoFDLrL94o8/u9myryrIv3REDqJvlJDRs+IVkljAC/jhAzcA5szwgg4FyZj3Hh7QqB1imupNWMEbiadYEQ4GxgrcYjdoUYYwTFge62+V1K0iQB79cqUsmEu3FTq7ZMIYWACyBQlKIPaQWMGLrbehDBul57RrTOSFyegytnZqz7uDAMaXHE0CjEbLGGFIyhMRqPsVvQZTMbTO/3vaUz775v03syfSWlACQIicHiZD4wEs+6HgFhXjyEgPnQ6QRdFjkMbq6Gw9EFIChF1WDAOfCsW4EwLwNC18Q41jPo7nbxuKH5/RpWyVXO3C6/QIAUUvDOp/8QGFy3TjXMh+GeoWKwjo5JvCUxVKRji/nQ8cDLPB0jzdcrAwbrl3lAKUSebr6AY3PKulCko/Q3vV+jb0rL1Zfmedr8YPOlVQhQagkkEhsXg97jR8D4Va9Q/tQDE/QAB0jP8jKJlAIeEVpaNi4GvccD9l/r6YPhWHfRZ/YrajatRDLB9/0aDMil9b0RsQs3PSEsrJHf9PcnApFIBBKMpQD8wGgEMZ59mQ89hGE5zqXNtm7nga85HjN0kzCkHdAA+GHEyE/7kY+Fr2V+ZmaFWB8o8x/j/SYYHWGd9KRmnQ43nAGV5Xc83NuRvrzfCaBAIgVgCHMPEWKMMTzdfpN/aXHaBN4YXE9N2lK0pHTVfsePOxdiBFBLADZZ3zN0BGe/4Uc/F26tgKxSzkZBf7csu/nLvl+DzmLWoIftbnkCaBoIthY41NtKtUI4BSDB6MI8Aj4SIx9iyeVWCVW79JxGJs5MQgKVi7QDCd/ps6TxRCBoCWg9wI9GxPG8xe0y9jmUzHR2OcbSvVjmzJ/0fhtolxaL3hkdfXidFyjzRAput15rOLxof+T9TgAxOMw7ECGeG3fR9rvcLmHe0AZwcHhOrgsSQWUqu7D9bgcyvtTfek9eciDIKICigAicO/t03/BOSQ44ShSVx1QoZoVuTVYyM/0N7zcV2tPSbd7uheHMwwkqQwpl7rzDrlzpsdxstUchNyTIDi3xXPgQt9yuyJ0yFg1toh0gZ2cv1zYF/xnaRJnKOdiBZHcqOFzlwS89YVcAYnhsCeM5tAMerzzL7dyuuggUyrQPDmVs3d97Y/HHeb8WhMTqOd4ExsAL50UJKZTB4Z3hbK3Kyj/4okevWL+JMGEkOooQ3+UvWHRZMryPP0YICmnYc5orEUMTKVGmck52/vxytAevhHzYArlhgZjO3rLP44c/bMaS2bRsGVqe5SmbMa2qUrMJ4vs1ilC4F7902NH7OMe0zKmCyso7DLe7UxDdWsXNvUV8i3/3Z6m1X139/3OUW37/i0/bFNqWs1yOcTUBWuA/k0gplVfVFveuf6WPtxrygKv3mqINXcRn+1gf63185Bufuzy1eRHaIdRdlbNRxsKvaZ4N4vvNT8r6/+kdXty0O/Am1sYfuRth7atuGNGvdq6uXOkWx8bZiouBRsMvA/zkZ1FHWXlK+niLuLqKv62PPzlHFWdYlu+Hrd1DOp+tWLaScN/ct4feiBOBu711QyOw6tarYLgYV1z14Squ6OjFe8a80cZfBviJKliPV7Dro4/+ZtOq7+WgKJuHurRu8L7fi+ZrwX0b+xruQKwFcYszg9Ht9NENV/3dzW+oK01yRWY0tPHQOijzk9Fh9HEzDBzjweGY9oFT9qt+LYXS6H2/CS7Ks+6dswhahYI76IylMHQxuqEbfejdc3vE1dhvaPNpEzhz3DAMHFf7TEzqbBWUpGiy9H6/gOXe2j22wl3EcuiGMOiuGMG4ubuzEO80tvHgbocZw/osNo9y/ai02LD4QVb0Q45l3EXsjMC4ML9i6OEG6qy2fLoaDz+422FxMFYPPIXSqBVqYfsLvF+T2dWK1X7PjvE13PojHffwaezsEHSDoQvPehX9YZ7DgWHe14pD0W3/oNAw+36tnHP2953tlzEEA4YMg9BnA6MjbsZzht5J4qMODM99GU9Bd896Nf+P3y8jL3LrpHd68XqZB+eYhm5nObCDK+NbCO3aGTJwNnzIM3Ds9oUyrzMUNZn2GQ3T79dBbgCzhhu9sXxZj9drduXuDzoDvjge4OxwEO98VtPj8f2raeFMyrQGFBFNRt8vE/eA47J+mYerHuMJ4oycF/ow/7L+vmeI7fO4M9s/LvZOmZfxKBYF7cy/4v360D04wNzoK5vd4rH9JwIxuDGvnl0/sZ3KecRx/fTxjgV9KPM6yljGNq3SZPz9utAFgHBtbJn1Xh8LxzToHIHPG9/1x9kSzrXj8vHQXlUf6F8ti1+NZWzzEE36329e6y4DP4II+oZGzF89u3CXedFhGL8+Pfvvl2J6FjE9V5wLx9W+UJZlWRSHQulQStHg/t3e74//cmACN7fttu4QHLwIDOSL43r60tVP67N37B7vXNalz6RM+BWllViMJmP/6vvxozDHYLvRiwf/xnTc4IuTjd2sXK0LqeBMOB+ue1gX9KFQxkJZlhL+HR9wg95wZhv7WjZe5l8IxwNz6WKsz7C9dbxvLfp4YOwWkNAnOh4mdMDKTd/Qs0bjBZmM4cv02M0sLuZCKivOhd3jgWenrGvWtbOfZmgfHBwPG7SvEavlvo0ZHvka+IJAVjGNi2X/aXpm+sJZvXNZlp5Vr+pCwZD0z4+HJq1h+UbfaPvBcyLDl3VcjYux2chseqC33vXsrMsD42JDgP7R8dCkOR5hxR3c1o22+8cQ06A9tldl2can3eOB5x02qxYFjSqePXmoEB1o+3j4svPW+2MNsYZ5+x2dYZ6N61kFfWTWi3kbW9CLg/Oo8x5lWaatUB7TGIif9tA4dnI8vPgrxiPld7jRNn8OY2a58vDunTY20tr6OFrvLfsRvUBP1t9Nu/dK0TwB9O1uOh78NpSyedOT8TnQA+ILHWSVWRa6Z93Ghmf7oe+/f1T8r//iX/zN5vgr7eFPOR70nmVeG5pCd5NZqowhJGXQCsdlBywL5Jq40W4yabHdtkNPytjZ0FO7BVzwfWx4KsMTJRwyWTVhcKHJrUIOtrhdRHci3nOM/Q49lLHtFsqY7rb7vY0yIwPLx0cGLSY58NPyic4w9qyJdTwyZ+N6tAs0j+f2NvKGo7aBjS7ENY/YX9MbgQ2e4cPWqtDW3Y0aGhpIs891fGSmhQz+l4AmN/SN4HdPY6wz09fKO9uRfp+388u2ZQfH+njlkGUOG/iYmbVloapXdPeT7oZGBbq2g1o4Pn75P3fATeM2b0lcbpsZeuNiXRCw3JeVZhHQRiJxxbHMss5xhp70w2pWq2X3Ct12DZGBvV9+fJCBaWlCcnuapm/a8mcmHevQpi0PWfcQ08X0EAuB4YooAoTg12hAe3zAVmVaelYLQhabnQQ0+8kcp5k0UbbgRscNbdn205MH1oMOnAjzHlzm82gMPc7Qj9Ox2UOhatJtnlUaLUE2aPJ4ycg4YoKb5ibQA9Kztp2ePScXa9Gm6eJSmbqMy66rWIqJ1jj5iAXtavdssyFIs0yMHy9Z7ZUO/MjE2rRNf5re2jLGRnzkz2JfmT7QeBxCOLYQxuPxUmv7Ymmd43j377N5K9SspLv3GppM37U/PrVyvDS4G36LCNtH1hBjwRVtDD3QsQ49RF/LGXrxHU/0xyGHFg0i5EIZ/jrO/u5O20/xQX8BW9pmUWh1Zg1J1M6E35zbJmXBqsyT7q4bPZm2uNhyxdULb+WbQwLrZlEpo4P9ub3exz/W3XqrH6RRi+qN3Z4RtOdg0y09P1OlaGcNTtZwdtPc4Ta/G9qyiUdeaH2kHw5X4/J9g/d/zbSHHh7ftltNilpcTYhWFp+fdzo6qvo3fC2IKEg6YgyNFmjzDNr0uRfXn+zCPlzOj3nglJ68d0GvCt8ty7T28tRCw8DHm9XI+Xnlv7CLlbVWZ9/P5Blo8xh/29bPIXojHnmoH8JldAc35EBZ6L7Qj8jg+2LaQ3lkaElE6xY5x0078sQahAqSbrmH8WnaHtsrudL8drmW4AguDfTWPHLLj0ZvPbQmune07drhGU/JaDx8nm4NnPz+IwicEsas4cZPFzuzaAK9iAf+l6sJULFuD/ciAunfuN4PuFgotKJmu9E8xZPWdW02W3aefqKNlIdHK4/oM51b06bR4qaDnqHNexJXG39kbHwyjQy68J8e8K7dxjJ2e2BMk9/nBuXO9Vun/BRCrN/RDcuNNm2ih0DPpvHIetg746y7+XC3vG3B7A3tuM/r3XKbRy3bUowxMjTwJx+LHjIp3bNalUYySfz2bVF+rDe0bzIhycEEPUnDmTe03R+20xvnWsG73wL6IpBec972iLPHzHl5trvNHvKoG27yBo885Q0deMx1bPC6f/+IflBNfG9qMvZELaYmYPZvf6lu/Fj/8X+WckKsGx191vgd0kM09CK2P68Upg7e/dfpvXcQOWh2t7TtVBkop4+45SaPu+Y6wyLwXyfngr5Sk81u69IcZd5QgVT0YXrD6oO/McUMcJAJdGd2BoRGu+EJLYjtcHYar8JH3tkH9P7uRnrlaZ+uoSJVoeQ177lPNQ4RwIX9efoa3jtX6NW6Tne30RCF9Jx/Jsg/2p95VHXAhzQRolvuzuxAu/p0PXBmjVdl4WPv3UDKzJTsIy95eWAIkELan/Y5kAYig4EDs5NzzgP6Ql0qjdpDoAgNZvDHnwmWj/aGfwcMbgpA6Es7ffa75ha0DL8MGPSV2C8/UDh9/INruBVIDHA7L984gQRUj7rmOiG4AT7bwdlLfvXY7rMzrVmZdkOtKGtRSNlgmRj04Ttyw7Z0+rShJwy4iIgYo9EIPSAbnZ1K8QPFyq2h+FF6P/TDoU138uEqICbAfcBEGHKnNdOcN1XFuTSeC9e7PbRIBUgZ3PDx5refqmf0YSYIybQIHbrFpo2N27SFtptYlvEHxUqVT3Xob4a5vxWxaJanhAIpsG/18H0Zmh51y98uHpyqSV/A2clGTejuK43CNLvhfEc+fGXj6+of76YMlLclnDgj0C1HGNOTHxp6R3cPZXeFwS349Mo3nAIG3C0Nz1blDHWkV7/lNkPs7VzY9r3NOaZVnEvv391n0W0ZraQPlTkBO6FaB3xLE5G65R4xFnqETqNjzJDeobvF+EO3eV5n3bzqDT9b8mU8Ho3//0EfbiwRuClw4VWvucmnH3iqfnhQf4i6ymY9pLsn9ZiH1mWRvnc24bs7lZYT4fdlcM+kFBPzvoCLEPGWMDqauyea0Fv02jKxNvFDvPo9n/sVYA/r5YNCAmjArNvhNW+4yTjGtZDVBuCcUgunHoDu9uBcq1LaWSmDejghO6C0PWHCnl7O7oSz02j8oI3dW2J9q0wYD2Njc7a85h0f+/Nc98p9uHGKBjBAr37LfZ4lhJ5k64uY4TilJvIQdPdDtjOBJcVJhymeGBk01QGjkmSxC/qYoS/RMQbPgX4QiszEsXNy3i959TvetuTTuQUrKkElApfc916YKq9jw21+UZctDn5al2keg+5HJIsYW0nwnJ1Oo5ygGVzYLplkp+vQnTlrQdPmPdE76ypIi/VW7bbmOT3ultc9ah5OTZmGDoRBM+BtnHzRDzu59UVqq0sW1EAuZUJ315UxFZtV4kI2QcbkT5TV7WOkA6++p5m98eDuu2HxfhpvegjdSHcvsqKrzEeOJjZ1tPm4zTyGaQIx6AAuPO7qly3hGfXX+d6xrvmVymR6HlALPHsjk5iGHhToB951vI5OlGszkJZk3nXBxWzeiSYaTz9MW9DdVxo/Z9k9jBZ3mCzGU7q0UmUJYtDRcLvxsx5x/JJZXUdiqVBqRZwL2Snd3ZP9aPNCrsOkOWGfPrrip1taw6+y06nuzIgFEbtu5ifasm0efgzbcmaiY+fdbw8/c8yhGzgVa8FX7G/T0sebxxgcfrUOxG67XsaDmqXt1qZLa2n4irNtap4/H9DkqSdRqUM3RKfH/MI8Ao3+7SzdZ9F+NG6oPiMZow8/wqSPEiIiBGvlWic3+RW9zdd4Lgiyo0dy6Wom6ZibDr93i095Ht8+OuqnjVbxX9M7Pcx7WO7oEeZP9CTGM/HDsiBJ6Gjp4k6W8D5HdsOZ12XxtgU805YwK9Paiuvd3UOgHhApKeVfHg0Vn2LW1/J8eqUVjzx549FyD/O4mCEuwvzW4pcBbftY/qwKKIWBq+H2sICjtLswX62FlSvj7bzPoPh12HzQ2OOD0pFIsk3Q+LDn9S+8kcIs+043rw4RERcRlkNDr0Lxg3Zj1tExRnBn+JtJHzgasRtWEqvCzZ/wTr7GOKZnTx4zbfj1wpOI+XFqst/g5Ac8v9zS7p2Q/UY9EDoB3aCjz55u6fZDPycx/me4TSvMu+jeMpo+3u0Ib6EL8/V0tA647XcmGxiWTQjygAyZpIy1EUJmefzuptQDnuc/4xSv+2+LTtcFF7Nn2cYmGjH+UASJD2QrzIOIny8TJULA+lhaYRjv5HMgA20S4j1nahIIiZLkRLHhes/7aWtJE859Y5LO7AJKRyfoQf9Ad4w/SLnRQo8I1bmI7plhBVP1wZAYq+VaT8fVFeWln+s4IUGe/fwAarIZJJ6km33jOU+NTXr+aT+aPHF16T2iR48SuAiWIqJJIP6U4EzItZK+xfYiBKD8FXq8xCIRiNClPJbF7sTwjDX8AmJmEMLC57Uaaqa2gtAUcsKaO0PJvoGf9ehcxRQuKeEue+hEhIgISF6zL5+mP0xbCVkRF8SFXATS+CUjIU+A4X+AdeS1XI8YcMcSXgoiMBZCLM9KQc3UIuZtmjc54ZJPtuUWxb3A53g63T4ViXR03WKY96AjQQu8hcHBD9M1VYqIIAIpwBrPiZCAyKAnq1pZj6tkCiD/SBEBIcYsHlnOzv6zn+hBb0z8Esv5NvfGxjNb1B/pASE6PcLZCV58zvhxzE+S9IEiugtpO1ePU826FqykTMejNfvAips7/mZnHgJxHmbjzBqBtPF4bNA32eYe+f4T8it6L12HMI+4iIiLbcxziO0VaXWxjdjqoPxb/5SnS+vENKwPkblep7KYmfl1n7EBIggE4QyhNtTOZggdaDfHxvxPtGOFcK/wVk8JbYiurpQIold0Z3bzXxIE5wHqOrq4eBIhMfpbhECAlEAmMi3mOijX11be+6UIMRDCNHDUBbUVpK2j/29fYjkq1L2zSWKDiQNdRw89Zt1dJgdx9gqniNDjIlAI03TVjamaMjiGdJK5ZppKJK7HUV4/fnycdJERjCCMsa6tg5qFFoRE0yaYGhLdS3/X6gJBIIjtwmGSvDgCB2GtxMlFxMYonnYAH9kpfOxcwSfPtXyCA3zaYjpkIQ3zqXTduoYbp2laVSkxzyuLKVE89l6Pn6nivf+6O2MXd/4Wb7U8haeXV7LLKRv4F+60JTRdmMcjlKuBBE9aa8h2T/1b+279gkB00eMgdHogIoIkz9CJMRsDkooAWtBdFuMu8zhku6ykaqpUb73gVtwqiEBEVCVTppRBlUCRSF1nagZTpSpPD+zxb0e7j703pMtIbcUYdLEVN/WW2P5G7bJvi7cHvyH0oAiIQEXo+E0aTQ8YCG4zQ7nm2032tcd0MZwqM6HpyyrKaSgr/kTb1Dvs7hCBMiRVU1GJMiCi1aOTEVHmKZRlmFZVn8sCnjJj47WhZjGPdKOgf/U3pL61TVla4hc9gh5bXXSIrbuM0WfzcBuaqcy162Rhp2aTiXATpkyrMjCtd2yHsAVUVUZLlaY4lBRwvh7VfTYXlHKlKXkqw7SadrHPIh7ya80KXSYX08+WaAIT/KbS6ts7yaYJSkW3GAK6yG8SneDqWZmyKI2bTSZFMy2aaUhTVZU6JlO3YztGiN9Y05QrVQplsheM7hrqUT1CU01RmjItQ1WGUl1s+7USpibqoE9fiBD9TBAalC3Z5Fs8waZH9IgQF1yIgIakB7qBuGEmGrtiSwIVSaGsUl6lnOmUra2TVT4txbQMlCmnKjMTt7WGVtc9a6Ap20GUocxTpWmaqtxmcOWBIbqfptvaxi/pnvwXtCSkB3RUEGw7XpaDPrtNR/WWNVsTuyEVTpamoayokvHAtKb2Cl0MXVheqlJJpUopryhTRmFV0yonD9tBU6GUl6GsVJW5Mm7Kuk2xhwmoiboSnkjg+Wxxc2gScmtlhfLe5OnVSeompq3oESJ6uCDYhl7MB0Gz63s2XbFlTYMQhZVUlc5yFtg5qqlLLNghwco8TUUqc6oyqEqhbPOephWeY6WUMxtIeRlSft2lDjd1sIm0hlM+p22onSCIyLMJEd/THZPU7tVtJ5oGoxB6wFYQF+Q3ekMs19Lf6mbL6r0bqqKoKCwxPRvZqfvRvtqqlkXfNu/7RCiZKoVSFarKkPI2T21gVef0EFaUMk1hKqbpUroUCK/IMt7HDgoxBpHW4tnPLg2G9nMLjXv3W0L5d3EhKkToYZ4meZ4aYple+tt/rpumcJamSkxDaWe3TF+n3vqfH9ep1lOJrYpyCsFWWCvi6T3b8FY7x9G1cqoLU35qqi2nSYeqE1R9ZJcQxN0sA2nqM7ZbIcJ/e9uM4lv+t0klxCFq2wJCRcSLPC2Pda/Ofm3Pmq29xso8KZQVKLpntLhzWj0+OdU21oqIClH1yKNat7E2HX7ct1rZmi7t1Kn81KmMdqbi5VqrXi9VPGUiTzsExF00Ygyn0hAiYvv8+6dTfdv/gur5B+IieoSo6AjB6/n8ddiMf3Le9sway0umkEKqXe22/Ls4/WvqsVMFESVsCXEQXv5xvYoyL8+ckYqqWqtD1dNOoKpqW1UTMY2nEp8qBKLB/SZ7fOtvJZ6WzL5FzHqIMAGRmJ+aBOrzTWP20s1UqRKk2qKL4zNd2HpSp1pLxaNaI7Yitlvi5ZfLWkW6VJ6RMm5pAVTVqUqVeit78AQiYtKQgaTw3EYETeaeKj2+/S19S+8XcREjQmxF6FdIysW/8GzE2hpzViRUKUXYaWI40wWor1rH2Ta2XWyJCj3i5bIqEjRFn1te/JK+QBVlYxhvZRdqeUIQJOWJU9vtNiZMtC2jlvxB+HYv9nA16YkLMRNbSVripfb+zDNhjdmeNXtlGSARm1QTbpxwfSqnOhEiPlBFXRA/7stFR0Eyu0Qwr1PRFfWUbXC3QeAZUkdk/kM/ZQuX++OLm6R1Ezyxi3AR0T1Fur0KavX2dNjWFXbaZKpKiLhxc5a8BDOniIoK24gQ8eOil1KvApiZUVRVqVLl65wVdBARLYiI3/4/fdF9cyP1TZuKiPhDYy5+I7wOBTXEMLMrCvT7IbgM/9txUWMpoUpVERfRQxxs62W9lFJcTCnRG2TPeq8qVUqVqqiq7Xa7JcZ4DjmEEr9MS+rdT9/o+N+7iIsR0SUVxYA9jLT41HgMuzeoKHKKf6j6qMNaTfMnvKTdtepNTrWNU72pok5x8fLL3d1XefNV7x01VC9VHMM8NAQDkYFgZOC427HH/da3znej/RvxlngSZkiogOzSPPFUHYHyIpf62HKphqJ+TdsjR1JVlaqqqDcV5WW9eukO9JoaKFV/zhgUoyivod67CPMQRBII5KaHho97GOfcr21YaKFkkzbxvrGL3RmEFJQeLqTFW3YgL6TdT4aNA5SXtiCUq7ypIsqJen27/rhTOpSCQvFqKdwcFMo4KKrctoKwGCJyJBByx0YmGm90v3iT9mdDdcSTyMuZhJTSfiwknqDd4sub52AUntFBliMpL/VVy/awJerHrdW8HBwUXkMVOmo4VN1UqbptCRC2FrsMtcsQacPyZ5Z1p/vz7S2nd2+0/RuZf8vFqZnKmWb0TPYS747spXOk32OYHwqv25NJuVQnVfWoauvlOhUODigciioYN9XVWn2oUuWd/MOfEAsiLSHCqF16OMn8pvvwp2/HV7lfv9J49IfcaEjlTJphn3JPSrM1/9zul4eAFfqpvy4oSu2W2+26rbKtH7eoUymdg66oQincKAfKjflX9D2xhZiJ34sUZIwJJRve5X7+2Xec3bLBNxl8s61ZOSuV+8y0l6Sk5997Vm9mnupQPtkZkReiqqKqWnWoqlJV1asUCm5KoVRNDaYOUK+pUnf083a+ZisIEonfJ58kIxpGmrr/Mzu62/29YSXDGOyA7g7814Fptj1rKY6z3MtEqtfy68AbdgWH08GjoFw31Km86eWiFGWxKxwoVKlSdcOjN6tS5Ut6n2OEEkKmvx/YvTipj27hLff/v2KTfLhJSt73ff/Qi5wUmS9pip5JSlK3PcSHEPzQOZ1O4YZC0umgljkoqlevUr2UogrF63uGJWAYY9yxlm/VPMgYkVsYwigxmiqc8IAHw+9nI6//Ma/tjnn5UuZxnymTFB1s62Cf4Ak6TrVaIRVCta1SVdUdOgq9lOplaoBSvP76HkOTYTRDfJue5Y41EBkMgsjdMcaGFZN6+EUPjLdXjj/x827SGia18Xi8vDxm5jEzJWnW0T6C0AdVa4VLeaHmzOlyev2kqkP1rpfSlfKaUqj6aq/bkIQx/r3v0Evc9juE5ScpcnfcNTY0PvklHdzqQfKVp2drdr3dcpvzJj48cfPx8niZx7ysS5maiZkPwxTz0ukz5D93qSon1VWnl67KYqEKt8HrGAlIw7/3Jb3FzyUs7kTaHXfHDeoan73l7xoPnA3CWy2/2Tbxvompl8fjZeZLLitnM2l2/bMGdLVWsBsk+sKXr1Odat6Lqo7SqxyqUChf7Z063OkAr3jhYiKZdPNlvcUPJGIQRkWOoPHXDV/6kg7u9GDaskV84+0Tz5mofunymJkvKQfyPqe+/e7WeDAdSgimcPoSVaWUXnrXi4MDiptSVYrbHX7lOwWJClLidvuBt/MxKUIMdmXQ4Gpq9wZveYBtWxLQulc1XPOMCs/j5fE6O7AMZXv71JlZ3NQobtURbGoP/jRFCH3bEvTlm2atqjpVofRSXSnV66aUedVXLPhJXieR+Do9/my1+9jXFRGejG3uKnfZ0NnwyS35xgPu1wfxnfoPzolXTJAnpctjZixnTp16V7Pt7Syb2oaNbfg6v8uuz9P69o81fqK4FKAWT1UODlSv3oteKKWK+pJ+4Jks5Y6VKP7e/9LvTunjlKSY7SKGevinTzww4Yu3snerB+Gvp342PYOCpi6akDFRmVMfIo+ZmZUps1LePL24gs24PUNHdb10B6VXhwNfX3AM4+2s5Yt7jhhBhF3kk9xB/RlGvNH6C/JfaPGH589fC9ZNSm44a2Lm/5V5zGOmPKaUNj934YN8OB1XDkUVVZSuKw7q6wuOYYxv0gd8Wb8TQ4RdeGLAH7ZB+S9U/hmM/rD9uadf/BvyGrb9+d/tMfPosjJllg+yuIBNbY2hqpsCpdeBQ1Gqq5svDgyeMcQX9hpEjIiIXeyOu4kDGxZOOHJLK/OH8zdMCB/EwqgJuf/f7z8p/8rMozzKW3+34akPh6NzKOqgV1EHqhfl4DiGb9EPfEVL2Inwml3E1278raFsQuHb2XnUA/3XM32vmmwRNankhqSG+AmWpoTKdMynPh5BG7dmFHWgCge9Si9TgxvjwRhvp5tv0feIEbtosvzXN/zd5I8Nfmuq1gvDzz0tkDaImxD7vzVG/iATjNl62HzYh1+rDlR1h1IOVFGKY/ktWsh7R8PsBs1Nar+fDSo3RlX8FV5gvmH6WPm0HYKfUY4NbNPPSZvaj61v7FUHVVT1quJQdVPK/Lzydrrf/5LW1G/Q0rSWt7Ok90UvWD/3m//v5aB6VakqVdRNKeuG+xpe9gL3x+idrg9XRh+ujJthGDVq1JjwhBe+LYy+qB8chqvRjdFtGgzGqFGjXpxwpxfCLdS0MND1wxjd1eBqeLPBoDbo2eBKL4xvheqG4y14O65GN0Y33sygNvA2fDrhXS+U328T3p1w4AMaxM7VYPThZgwTvBscaHjWC+mGqg3ua+HKhnMb7A2KbjD6sMFKazS3zu7W+MoL7s+2BcXn/om1DaT++g2WhoAGXw3TGwy00PYjb4pfP0to+yl9N3YFAA=="};var Od={skyGreat:"#FAE0C4",skyGood:"#EEE0CA",skyMeh:"#CED3DB",skyTired:"#BEC7D3",skySore:"#C1CFE0",skyFloorMeh:.3,skyFloorSore:.5,fog:"#848E9C",fogAlpha:.95,fogEdgeAlpha:.5,rain:"#4E5C74",rainAlpha:.34,pool:"rgba(120, 152, 196, 0.30)",dropFill:"rgba(120, 152, 196, 0.75)",poolHighlight:"rgba(255, 255, 255, 0.90)",snow:"#FFFFFF",snowShadow:"rgba(60, 72, 92, 0.55)",mote:"#D86F32",glow:"#D86F32",glowAlpha:.15,leafColors:["#C9783A","#B05B2C","#7F8E4E","#D49A4E"]},$f={skyGreat:"#2E1F1A",skyGood:"#26201C",skyMeh:"#262836",skyTired:"#161C28",skySore:"#1F283A",skyFloorMeh:0,skyFloorSore:0,fog:"#C4CAE2",fogAlpha:.6,fogEdgeAlpha:.32,rain:"#C8D6EB",rainAlpha:.42,pool:"rgba(170, 200, 240, 0.34)",dropFill:"rgba(170, 200, 240, 0.75)",poolHighlight:"rgba(190, 214, 246, 0.18)",snow:"#FFFFFF",snowShadow:"rgba(0, 0, 0, 0.35)",mote:"#FFB870",glow:"#E8793A",glowAlpha:.22,leafColors:["#E08A45","#C9693A","#A3AE6C","#E6B35E"]};function Wd(e){return e?Od:$f}function Fd(e,t){switch(t){case"great":return e.skyGreat;case"good":return e.skyGood;case"meh":return e.skyMeh;case"tired":return e.skyTired;case"sore":return e.skySore}}function zd(e,t){return t==="great"?e===Od?.22:.28:t==="meh"?e.skyFloorMeh:t==="sore"?e.skyFloorSore:0}var _e=44,qe=0,jr=1,Gn=2,ba=3,va=4,Gr=0,ka=1,Ta=2,wa=3;function em(){return{state:qe,kind:Gr,x:0,y:0,vx:0,vy:0,r:2,age:0,life:8,twinkle:2,phase:0,sink:!1,restX:0,restTimer:0,rot:0,vr:0,flip:0,vflip:0,colorIndex:0,len:12,opacity:.8,theta:0,side:1,cornerX:0,cornerY:0,cornerRadius:28,baseX:0,amp:12,freq:.6,edgeX:0}}function Vn(e){return e.seed=e.seed*16807%2147483647,(e.seed-1)/2147483646}function G(e,t,n){return t+Vn(e)*(n-t)}function xa(e){for(let t=0;t<e.length;t++)if(e[t].state===qe)return e[t];return null}function Di(e){let t=e.left+e.radius,n=e.right-e.radius;return{x0:t,x1:n,valid:n-t>24}}function Ld(e,t){let{x0:n,x1:r}=Di(e),o=Math.max(0,Math.min(.999,(t-n)/Math.max(1,r-n)));return Math.floor(o*_e)}function Ea(e,t){let{x0:n,x1:r}=Di(e);return n+(t+.5)/_e*(r-n)}function Qd(e,t=1){let n=e==="tired"?132:e==="sore"?104:e==="great"?32:e==="good"?16:0,r=e==="tired"||e==="sore"?Math.max(1,Math.round(80*t)):e==="great"?Math.max(1,Math.round(26*t)):e==="good"?Math.max(1,Math.round(9*t)):0;return{mood:e,seed:e.charCodeAt(0)*997+e.charCodeAt(1)*131+17,age:0,lastTime:null,pool:Array.from({length:n},em),bins:new Float32Array(_e),gustTimer:6,gust:0,dripTimer:3,clumpTimer:3,targetMain:r,initialized:!1}}function Pi(e,t,n,r){let o=xa(e.pool);if(o){if(e.mood==="great"){let i=G(e,6,12),a=Vn(e)<.4;o.state=jr,o.kind=Gr,o.r=G(e,.9,2.4),o.x=G(e,0,n),o.y=G(e,60,Math.max(80,r-40)),o.vx=G(e,-8,8),o.vy=a?G(e,10,20):G(e,-12,4),o.sink=a,o.life=i,o.age=t?G(e,0,i*.8):0,o.twinkle=G(e,1.5,3.5),o.phase=G(e,0,Math.PI*2)}else if(e.mood==="good")o.state=jr,o.kind=Gr,o.age=0,o.r=G(e,7,11.5),o.x=t?G(e,-20,n):G(e,-60,n*.55),o.y=t?G(e,-20,r*.9):G(e,-40,-14),o.vy=G(e,34,58),o.vx=G(e,12,30),o.rot=G(e,0,Math.PI*2),o.vr=G(e,-2.2,2.2),o.flip=G(e,0,Math.PI*2),o.vflip=G(e,2,4.2),o.colorIndex=Math.floor(Vn(e)*4)%4;else if(e.mood==="tired")o.state=jr,o.kind=Gr,o.age=0,o.vy=G(e,640,840),o.vx=-o.vy*.12,o.x=G(e,-20,n+110),o.y=t?G(e,-40,r):G(e,-80,-20),o.len=G(e,10,18),o.opacity=G(e,.45,1);else if(e.mood==="sore"){let i=G(e,1.2,3.3),a=G(e,-14,n+14);o.state=jr,o.kind=Gr,o.age=0,o.r=i,o.vy=16+i*13,o.baseX=a,o.x=a,o.y=t?G(e,-10,r):G(e,-30,-6),o.amp=G(e,8,22),o.freq=G(e,.4,.9),o.phase=G(e,0,Math.PI*2),o.opacity=G(e,.65,1)}}}function Hd(e,t,n){let r=xa(e.pool);r&&(r.state=jr,r.kind=ka,r.age=0,r.x=t,r.y=n-1,r.vx=G(e,-70,70),r.vy=-G(e,70,150))}function tm(e,t,n){let r=xa(e.pool);r&&(r.state=ba,r.kind=Ta,r.age=0,r.theta=0,r.side=n,r.r=G(e,1.8,2.6),r.cornerX=n<0?t.left+t.radius:t.right-t.radius,r.cornerY=t.top+t.radius,r.cornerRadius=t.radius,r.vy=0)}function nm(e,t,n,r,o){let i=0;for(let u=n;u<r;u++)i+=e.bins[u]*.75,e.bins[u]*=.25;let a=r-n;if(a<=0)return;let l=Math.min(12,Math.round(i/3));for(let u=0;u<l;u++){let s=xa(e.pool);if(!s)return;let d=n+Math.floor(Vn(e)*a);s.state=ba,s.kind=wa,s.age=0,s.x=Ea(t,d),s.y=t.top,s.r=G(e,2.2,4.4),s.vx=o*G(e,50,95),s.vy=0,s.edgeX=o<0?t.left+4:t.right-4}}function Ca(e,t,n,r,o){let i=Math.max(.001,Math.min(.05,t));if(e.age+=i,!e.initialized&&e.targetMain>0){e.initialized=!0;for(let l=0;l<e.targetMain;l++)Pi(e,!0,n,r)}let a=o?Di(o):null;if(e.mood==="great"){let l=0;for(let d=0;d<e.pool.length;d++)e.pool[d].state===Gn&&l++;let u=Math.pow(.995,i*60),s=0;for(let d=0;d<e.pool.length;d++){let c=e.pool[d];if(c.state===qe)continue;if(c.age+=i,c.state===Gn){if(!o||!a?.valid){c.state=qe;continue}c.x=Math.max(a.x0,Math.min(a.x1,o.left+c.restX)),c.y=o.top-c.r-.5,c.restTimer-=i,c.restTimer<0&&(c.state=jr,c.vy=-G(e,10,22),c.sink=!1);continue}let f=c.y;if(c.vx+=G(e,-18,18)*i,c.vx*=u,c.x+=c.vx*i,c.y+=c.vy*i,o&&a?.valid&&c.sink&&f<o.top-c.r-.5&&c.y>=o.top-c.r-.5&&c.x>a.x0&&c.x<a.x1&&l<5){c.state=Gn,c.restX=c.x-o.left,c.y=o.top-c.r-.5,c.restTimer=G(e,2.5,5),l++;continue}if(c.age>c.life||c.y>r+10||c.y<40){c.state=qe;continue}s++}for(;s<e.targetMain;s++)Pi(e,!1,n,r);return}if(e.mood==="good"){if(e.gustTimer-=i,e.gustTimer<0){e.gust=1.5,e.gustTimer=G(e,7,12);for(let d=0;d<e.pool.length;d++){let c=e.pool[d];c.state===Gn&&Vn(e)<.85&&(c.state=jr,c.vx=G(e,150,230),c.vy=-G(e,40,90),c.vr=G(e,-5,5))}}e.gust=Math.max(0,e.gust-i);let l=26+Math.sin(Math.min(1,e.gust/1.5)*Math.PI)*230,u=0;for(let d=0;d<e.pool.length;d++)e.pool[d].state===Gn&&u++;let s=0;for(let d=0;d<e.pool.length;d++){let c=e.pool[d];if(c.state===qe)continue;if(c.age+=i,c.state===Gn){if(!o||!a?.valid){c.state=qe;continue}c.x=Math.max(a.x0,Math.min(a.x1,o.left+c.restX)),c.y=o.top-c.r*.28;continue}let f=c.y;if(c.vx+=(l+12*Math.sin(c.age*1.3+c.rot)-c.vx)*Math.min(1,i*1.6),c.x+=c.vx*i,c.y+=(c.vy+14*Math.sin(c.age*2.1+c.colorIndex))*i,c.rot+=c.vr*i,c.flip+=c.vflip*i,o&&a?.valid&&f<o.top-c.r*.3&&c.y>=o.top-c.r*.3&&c.x>a.x0&&c.x<a.x1&&c.vy>0&&e.gust<=0&&Vn(e)<.6&&u<6){c.state=Gn,c.restX=c.x-o.left,c.y=o.top-c.r*.28,c.rot=(Vn(e)<.5?0:Math.PI)+G(e,-.18,.18),c.flip=1.25,u++;continue}if(c.y>r+30||c.x>n+40||c.y<-80){c.state=qe;continue}s++}for(;s<e.targetMain;s++)Pi(e,!1,n,r);return}if(e.mood==="tired"){let l=0;for(let u=0;u<e.pool.length;u++){let s=e.pool[u];if(s.state===qe)continue;if(s.age+=i,s.kind===ka){s.vy+=900*i,s.x+=s.vx*i,s.y+=s.vy*i,s.age>.35&&(s.state=qe);continue}if(s.kind===Ta){if(s.state===ba){s.theta+=i*3.4;let c=Math.min(Math.PI/2,s.theta),f=s.cornerRadius+1.5;s.x=s.cornerX+s.side*f*Math.sin(c),s.y=s.cornerY-f*Math.cos(c),s.theta>=Math.PI/2&&(s.state=va,s.vy=40)}else s.vy+=1300*i,s.y+=s.vy*i,s.y>r+20&&(s.state=qe);continue}let d=s.y;if(s.x+=s.vx*i,s.y+=s.vy*i,o&&d<o.top&&s.y>=o.top&&s.x>o.left+2&&s.x<o.right-2){if(s.state=qe,a?.valid&&s.x>a.x0&&s.x<a.x1){let c=Ld(o,s.x);e.bins[c]+=.12,c>0&&(e.bins[c-1]+=.05),c<_e-1&&(e.bins[c+1]+=.05)}Vn(e)<.55&&(Hd(e,s.x,o.top),Hd(e,s.x,o.top));continue}if(s.y>r+20){s.state=qe;continue}l++}for(;l<e.targetMain;l++)Pi(e,!1,n,r);if(o&&a?.valid){let u=Math.min(.45,i*7);for(let d=0;d<2;d++)for(let c=0;c<_e;c++){let f=e.bins[c>0?c-1:0],p=e.bins[c<_e-1?c+1:_e-1];e.bins[c]+=u*(f+p-2*e.bins[c])*.5}let s=0;for(let d=0;d<_e;d++)e.bins[d]>3.4&&(e.bins[d]=3.4),s+=e.bins[d];if(s/=_e,e.dripTimer-=i,s>.8&&e.dripTimer<0){let d=Vn(e)<.5?-1:1;tm(e,o,d);for(let c=0;c<6;c++){let f=d<0?c:_e-1-c;e.bins[f]=Math.max(0,e.bins[f]-.45)}e.dripTimer=Math.max(.35,1.7-s*.4)*G(e,.7,1.3)}}return}if(e.mood==="sore"){let l=0;for(let u=0;u<e.pool.length;u++){let s=e.pool[u];if(s.state===qe)continue;if(s.age+=i,s.kind===wa){s.state===ba?(s.x+=s.vx*i,s.y=(o?o.top:s.y)-s.r*.6,(!o||(s.vx<0?s.x<s.edgeX:s.x>s.edgeX))&&(s.state=va,s.vy=-20)):(s.vy+=620*i,s.x+=s.vx*.6*i,s.y+=s.vy*i,s.y>r+20&&(s.state=qe));continue}let d=s.y;if(s.y+=s.vy*i,s.baseX+=-6*i,s.x=s.baseX+s.amp*Math.sin(s.freq*e.age+s.phase),o&&a?.valid&&s.x>a.x0-4&&s.x<a.x1+4){let c=Ld(o,s.x),f=o.top-e.bins[c];if(d<f&&s.y>=f){s.state=qe;let p=s.r*.8;e.bins[c]+=p,c>0&&(e.bins[c-1]+=p*.5),c<_e-1&&(e.bins[c+1]+=p*.5);continue}}if(s.y>r+10){s.state=qe;continue}l++}for(;l<e.targetMain;l++)Pi(e,!1,n,r);if(o&&a?.valid){let u=Math.min(.3,i*2.4);for(let d=0;d<_e;d++){let c=e.bins[d>0?d-1:0],f=e.bins[d<_e-1?d+1:_e-1];e.bins[d]+=u*(c+f-2*e.bins[d])*.5}let s=0;for(let d=0;d<_e;d++){let f=9*Math.min(1,(Math.min(d,_e-1-d)+1)/5);e.bins[d]>f&&(e.bins[d]=f),e.bins[d]>s&&(s=e.bins[d])}if(e.clumpTimer-=i,(s>6.5||e.clumpTimer<0)&&s>2.5){let d=Vn(e)<.5,c=d?0:Math.round(_e*.68),f=d?Math.round(_e*.32):_e;nm(e,o,c,f,d?-1:1),e.clumpTimer=G(e,9,15)}}}}var Yd=[{yFrac:.16,velocity:16,alpha:.62,scaleY:1.05,phase:0},{yFrac:.44,velocity:28,alpha:.85,scaleY:1,phase:.37},{yFrac:.72,velocity:42,alpha:1,scaleY:1.25,phase:.71}],Jd=[{x0:14,y0:34,size:118,ax:10,ay:8,period:9},{x0:238,y0:6,size:92,ax:8,ay:10,period:11},{x0:132,y0:150,size:150,ax:14,ay:9,period:13},{x0:-16,y0:174,size:100,ax:9,ay:10,period:10},{x0:258,y0:162,size:112,ax:10,ay:8,period:12}],bm=[...Jd.slice(0,3),{x0:-26,y0:214,size:108,ax:9,ay:12,period:10},{x0:262,y0:196,size:128,ax:12,ay:8,period:12}];function vm(e,t,n,r,o,i,a,l){let u=l?bm:Jd,s=l?340/390:1;for(let d=0;d<u.length;d++){let c=u[d],f=d*1.7,p=2*Math.PI/c.period,m=l?null:Nd(t,r,o,d,c.size),h=m?.size??c.size*s,y=c.ax*(m?.scale??1)*Math.sin(i*p+f),v=c.ay*(m?.scale??1)*Math.cos(.8*i*p+f),k=m?m.x+y:(c.x0+y)*s+h/2,b=m?n+m.y+v:(c.y0+v)*s*1.24+14+h/2,T=6*Math.PI/180*Math.sin(.6*i*p+f);e.save(),e.translate(k,b),e.rotate(T),e.drawImage({image:a},-h/2,-h/2,h,h),e.restore()}}function qt(e,t){let n=e.replace("#",""),r=parseInt(n.slice(0,2),16),o=parseInt(n.slice(2,4),16),i=parseInt(n.slice(4,6),16);return`rgba(${r}, ${o}, ${i}, ${Math.max(0,Math.min(1,t)).toFixed(3)})`}function Xd(e,t,n,r,o,i,a,l,u,s,d){let{width:c,height:f}=t;if(c<=0||f<=0)return;let p=Wd(r),m=Fd(p,n.mood),h=zd(p,n.mood);e.fillStyle=r?"#FFFFFF":"#17171F",e.fillRect(0,0,c,f);let y=e.createLinearGradient(0,0,0,f);if(y.addColorStop(0,qt(m,1)),y.addColorStop(.5,qt(m,.62)),y.addColorStop(1,qt(m,h)),e.fillStyle=y,e.fillRect(0,0,c,f),a&&i&&(e.globalAlpha=1,vm(e,c,u,Math.min(s,u),d,n.age,i,l)),n.mood==="great"){let D=1+.04*Math.sin(n.age*.7),A=c*.84,S=70,x=340*D,E=e.createRadialGradient(A,S,0,A,S,x);E.addColorStop(0,qt(p.glow,p.glowAlpha*1.15)),E.addColorStop(1,qt(p.glow,0)),e.fillStyle=E,e.fillRect(0,0,c,f);let R=c*.34,W=f*.46,M=Math.max(360,c*.6),Y=e.createRadialGradient(R,W,0,R,W,M);Y.addColorStop(0,qt(p.glow,p.glowAlpha*.65)),Y.addColorStop(.65,qt(p.mote,p.glowAlpha*.25)),Y.addColorStop(1,qt(p.glow,0)),e.fillStyle=Y,e.fillRect(0,0,c,f),e.fillStyle=p.mote;for(let U=0;U<n.pool.length;U++){let I=n.pool[U];if(I.state===qe)continue;let J=Math.min(1,Math.min(I.age/1.2,(I.life-I.age)/1.2)),V=.55+.45*Math.sin(I.age*I.twinkle+I.phase),Se=Math.max(0,J)*(I.state===Gn?1:V);if(!(Se<=.01)&&(e.globalAlpha=Se*.24,e.beginPath(),e.arc(I.x,I.y,I.r*3.1,0,Math.PI*2),e.fill(),e.globalAlpha=Se*.92,e.beginPath(),e.arc(I.x,I.y,I.r,0,Math.PI*2),e.fill(),I.state===Gn)){let H=(.5+.5*Math.sin(I.age*5))*I.r*4;e.globalAlpha=.7,e.strokeStyle=p.mote,e.lineWidth=1,e.beginPath(),e.moveTo(I.x-H,I.y),e.lineTo(I.x+H,I.y),e.moveTo(I.x,I.y-H),e.lineTo(I.x,I.y+H),e.stroke()}}e.globalAlpha=1;return}if(n.mood==="good"){for(let D=0;D<n.pool.length;D++){let A=n.pool[D];if(A.state===qe)continue;let S=A.r;e.save(),e.translate(A.x,A.y),e.rotate(A.rot),e.scale(1,Math.max(.16,Math.abs(Math.cos(A.flip)))),e.fillStyle=p.leafColors[A.colorIndex%p.leafColors.length],e.globalAlpha=.92,e.beginPath(),e.moveTo(-S,0),e.quadraticCurveTo(0,-S*.64,S,0),e.quadraticCurveTo(0,S*.64,-S,0),e.closePath(),e.fill(),e.strokeStyle="rgba(0, 0, 0, 0.18)",e.lineWidth=.8,e.beginPath(),e.moveTo(-S*.92,0),e.lineTo(S*.8,0),e.stroke(),e.restore()}e.globalAlpha=1;return}if(n.mood==="meh"){let D=Math.min(1,n.age/1.8);for(let A=0;A<Yd.length;A++){let S=Yd[A],x=190*S.scaleY,E=f*S.yFrac+10*Math.sin(n.age*.35+S.phase*6),R=Math.min(.72,S.alpha*p.fogAlpha*D*.52),W=c+360;for(let M=0;M<5;M++){let U=((n.age*S.velocity+S.phase*W+M/5*W)%W+W)%W-180,I=165+M%2*75,J=e.createRadialGradient(U,E,0,U,E,I);J.addColorStop(0,qt(p.fog,R)),J.addColorStop(.48,qt(p.fog,R*.55)),J.addColorStop(1,qt(p.fog,0)),e.save(),e.translate(U,E),e.scale(1,x*.42/I),e.translate(-U,-E),e.fillStyle=J,e.beginPath(),e.arc(U,E,I,0,Math.PI*2),e.fill(),e.restore()}}if(o&&o.right-o.left>20){let A=(o.left+o.right)*.5,S=(o.right-o.left)*.5,x=20,E=p.fogEdgeAlpha*D*.65;e.save(),e.beginPath(),e.rect(o.left-20,o.top-60,o.right-o.left+40,62),e.clip(),e.translate(A,o.top),e.scale(1,x/S);let R=e.createRadialGradient(0,0,0,0,0,S);R.addColorStop(0,qt(p.fog,E)),R.addColorStop(.6,qt(p.fog,E*.45)),R.addColorStop(1,qt(p.fog,0)),e.fillStyle=R,e.beginPath(),e.arc(0,0,S,0,Math.PI*2),e.fill(),e.restore()}return}if(n.mood==="tired"){e.strokeStyle=p.rain,e.lineWidth=1.1,e.lineCap="round";for(let D=0;D<n.pool.length;D++){let A=n.pool[D];if(A.state!==qe){if(A.kind===Gr)e.globalAlpha=p.rainAlpha*A.opacity,e.beginPath(),e.moveTo(A.x,A.y),e.lineTo(A.x-A.vx*.022,A.y-A.vy*.022),e.stroke();else if(A.kind===ka)e.globalAlpha=p.rainAlpha*1.4*Math.max(0,1-A.age/.35),e.fillStyle=p.rain,e.beginPath(),e.arc(A.x,A.y,1.3,0,Math.PI*2),e.fill();else if(A.kind===Ta){let S=A.state===va?1.5:1.15;e.globalAlpha=1,e.fillStyle=p.dropFill,e.beginPath(),e.ellipse(A.x,A.y,A.r,A.r*S,0,0,Math.PI*2),e.fill()}}}}else if(n.mood==="sore")for(let D=0;D<n.pool.length;D++){let A=n.pool[D];if(A.state===qe)continue;let S=A.kind===wa?.95:A.opacity;e.globalAlpha=S,e.fillStyle=p.snowShadow,e.beginPath(),e.arc(A.x,A.y+.8,A.r*1.12,0,Math.PI*2),e.fill(),e.fillStyle=p.snow,e.beginPath(),e.arc(A.x,A.y,A.r,0,Math.PI*2),e.fill()}if(e.globalAlpha=1,!o)return;let{x0:v,x1:k,valid:b}=Di(o),T=n.mood==="tired";if(!b||!n.bins.some(D=>D>(T?.15:.2)))return;let C=D=>{let A=n.bins[D];if(!T)return o.top-A;if(A<=.08)return o.top;let S=.35*Math.sin(D*.7+n.age*3)*Math.min(1,A/1.5);return o.top-Math.max(.15,A+S)},P=D=>{let A=Ea(o,0),S=C(0);D?e.lineTo(A,S):e.moveTo(A,S);for(let x=1;x<_e;x++){let E=Ea(o,x),R=C(x);e.quadraticCurveTo(A,S,(A+E)*.5,(S+R)*.5),A=E,S=R}e.lineTo(A,S)},w=o.top+(T?0:1);e.globalAlpha=T?1:.97,e.fillStyle=T?p.pool:p.snow,e.beginPath(),e.moveTo(v-3,w),P(!0),e.lineTo(k+3,w),e.closePath(),e.fill(),T&&(e.strokeStyle=p.poolHighlight,e.lineWidth=1,e.globalAlpha=.75,e.beginPath(),P(!1),e.stroke()),e.globalAlpha=1}var Bi={};function Pa(e){if(e in Bi)return Bi[e]??null;try{let t=Data.fromBase64String(Md[e]);Bi[e]=t?UIImage.fromData(t):null}catch{Bi[e]=null}return Bi[e]??null}function Ii({mood:e,light:t=!1,paused:n=!1,poster:r=!1,showMoodEmojis:o=!0,ledgeTop:i=186,heroHeight:a=i,cardHeight:l=0,ledgeInset:u=16,ledgeRadius:s=28}){let d=Ud(()=>Qd(e,r?.72:1),[e,r]),c=Ud(()=>o?Pa(e):null,[e,o]);function f(h){return h<120?null:{left:u,right:h-u,top:i,radius:s}}let p=r&&(e==="sore"||e==="tired"),m=p?90:1;return n?<Am allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(h,y)=>{let v=f(y.width);if(!d.initialized){for(let k=0;k<m;k++)Ca(d,.033,y.width,y.height,v);r&&!p&&(d.age=2.6)}Xd(h,y,d,t,v,c,o,r,i,a,l)}}/>:<Sm allowsHitTesting={!1}paused={n}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(h,y,v)=>{let k=d.lastTime===null?.016:Math.max(.001,Math.min(.05,v-d.lastTime));d.lastTime=v;let b=f(y.width);if(!d.initialized&&p)for(let T=0;T<m;T++)Ca(d,.033,y.width,y.height,b);Ca(d,k,y.width,y.height,b),Xd(h,y,d,t,b,c,o,r,i,a,l)}}/>}function Da(e=!1){let t=Is([]),n=Is(0),[r,o]=Rm(!1),i=Bs((u,s,d)=>{e||(Bd(t.current,u,s,d,Date.now(),()=>++n.current),o(!0))},[e]),a=Bs(()=>{o(!1)},[]),l=Bs(()=>{t.current.length=0,o(!1)},[]);return Kd(()=>()=>{t.current.length=0},[]),{particlesRef:t,active:r,trigger:i,markIdle:a,clear:l}}function Ba({controller:e}){let t=Is(!1);return Kd(()=>{e.active||(t.current=!1)},[e.active]),e.active?<Bm opaque={!1}allowsHitTesting={!1}paused={!e.active}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={n=>{let r=e.particlesRef.current,o=Date.now(),i=34/2;for(let l=0;l<r.length;l++){let u=r[l],s=Id(u,o);if(!s)continue;let d=Pa(u.mood);d&&(n.save(),n.globalAlpha=s.opacity,n.translate(s.x,s.y),n.rotate(s.rotRad),n.scale(s.scale,s.scale),n.drawImage({image:d},-i,-i,34,34),n.restore())}Rd(r,o)===0&&!t.current&&(t.current=!0,setTimeout(()=>{e.particlesRef.current.length===0?e.markIdle():t.current=!1},0))}}/>:null}function Ri({value:e,onChanged:t,onBurst:n,barWidth:r=340,horizontalOffset:o=0,palette:i,locale:a,reduceMotion:l=!1}){let s=Math.max(0,r-20-44);return<Gd padding={{horizontal:10,vertical:6}}frame={{maxWidth:"infinity",height:56}}background={De(i)}clipShape={{type:"rect",cornerRadius:999,style:"continuous"}}overlay={<Pm cornerRadius={999}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
      {Ur.map((d,c)=>{let f=e===d,p=e!=null&&!f,m=Pa(d),h=o+10+22+c/4*s;return<Gd key={d}frame={{maxWidth:"infinity"}}>
            {c>0?<Vd/>:null}
            <Tm action={()=>{HapticFeedback.selection();let y=f?null:d;t(y),y&&!l&&n&&n(y,h)}}buttonStyle="plain">
              <Im frame={{width:44,height:44}}scaleEffect={f?1.15:1}opacity={p?.48:1}animation={l?void 0:{animation:Animation.smooth({duration:.18}),value:f}}>
                {f?<Em fill={i.panel}stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:1.5}}}frame={{width:44,height:44}}allowsHitTesting={!1}/>:null}
                {m?<Cm image={m}resizable={!0}scaleToFit={!0}frame={{width:32,height:32}}/>:<Dm font={13}foregroundStyle={f?i.fg:i.muted}>
                    {Rl(d,a)}
                  </Dm>}
              </Im>
            </Tm>
            {c<Ur.length-1?<Vd/>:null}
          </Gd>})}
    </Gd>}import{Button as Li,Canvas as Qm,DragGesture as Sc,GeometryReader as Um,HStack as Rr,Image as Mo,ImageRenderer as Ym,RoundedRectangle as Hi,ScrollView as Xm,Spacer as Tc,Text as Nr,VStack as Ms,ZStack as Zn,useEffect as Jm,useRef as jm,useState as Kn}from"scripting";function Zd(e){let t=Math.max(340/e.width,544/e.height);return{width:Math.max(340,e.width*t),height:Math.max(544,e.height*t)}}var Nm=[-2,-1,0,1,2],Mm=[-112,-56,0,56,112],Lm=[16,12,0,12,16],Hm=[-10,-6,0,6,10],Om=[0,1,1,1,0];function _d(e){let t=Math.max(-2,Math.min(2,e)),n=t>=1?3:t>=0?2:t>=-1?1:0,r=t-Nm[n],o=i=>i[n]+(i[n+1]-i[n])*r;return{dx:o(Mm),dy:o(Lm),rotDeg:o(Hm),opacity:o(Om)}}function $d(e,t){let n=(e-50)/340,r=(t-24)/544;return Math.max(.45,Math.min(1,Math.min(n,r)))}function ec(e,t,n,r){if(r<=1)return 0;let i=n===0&&t>0||n===r-1&&t<0?.18:.55,a=e-t*i/56,l=Math.max(0,n-1)-.45,u=Math.min(r-1,n+1)+.45;return Math.max(l,Math.min(u,a))}function tc(e,t,n,r){if(r<=1)return 0;let o=t*.55,i=e;return o<-28||n<-300?i=Math.min(r-1,e+1):(o>28||n>300)&&(i=Math.max(0,e-1)),i}function Rs(e,t,n,r,o){let i=qd(e.x,e.bottom,r,o);return qd(i.x+t,i.bottom-n,r,o)}function qd(e,t,n,r,o=10){let i=Math.max(o,340-n-o),a=Math.max(o,544-r-o);return{x:Math.max(o,Math.min(i,e)),bottom:Math.max(o,Math.min(a,t))}}var Mi={x:14,bottom:14},Ns=312;function Gm(e){let t=28;return e.some(n=>n.key==="date")&&(t+=19),e.some(n=>n.key==="name")&&(t+=28),e.some(n=>n.unit)&&(t+=32),e.some(n=>n.key==="note")&&(t+=28),Math.max(54,Math.min(260,t))}function Vm(e,t,n){let{year:r,month:o,day:i}=e,a=g(n,"homeWeekdays").split(/[,、]/)[(new Date(r,o-1,i).getDay()+6)%7],l=new Set(t.flatMap(s=>s.logs.filter(d=>d.recordMode!=="free").map(d=>d.exerciseName.trim()).filter(Boolean)));return[{key:"brand",label:"sharePosterBrand",value:g(n,"sharePosterBrandPill")},{key:"date",label:"sharePosterDate",value:g(n,"sharePosterDateLabel",{year:r,month:o,day:i,weekday:a})},{key:"name",label:"sharePosterWorkoutName",value:e.dayNames.join(" + ")||g(n,"homeDefaultRecordName")},{key:"volume",label:"sharePosterTotalVolume",value:e.setCount?qi(Math.round(e.totalVolume)):"",unit:g(n,"workoutUnitKg")},{key:"sets",label:"sharePosterSetCount",value:e.setCount?String(e.setCount):"",unit:g(n,"homeMetricSetsUnit")},{key:"exercises",label:"sharePosterExerciseCount",value:l.size?String(l.size):"",unit:g(n,"sharePosterExercisesUnit")},{key:"free",label:"sharePosterFreeRecord",value:e.freeRecordCount?String(e.freeRecordCount):"",unit:g(n,"homeMetricItemsUnit")},{key:"duration",label:"sharePosterDuration",value:String(Math.floor(e.durationSeconds/60)),unit:g(n,"homeMetricMinutesUnit")},{key:"note",label:"sharePosterNote",value:e.userNotes.join(" · ").trim()}].filter(s=>s.value)}function Ac({kind:e,record:t,visible:n,photoImage:r,anchor:o,onAnchorChange:i,onCardDraggingChange:a,palette:l,paused:u,exporting:s=!1,onRemove:d,onPickPhoto:c}){let[f,p]=Kn({x:0,y:0}),m={width:340,height:544},h=r&&e==="photo"?Zd(r):null,y=n.find(S=>S.key==="brand"),v=n.filter(S=>S.unit),k=n.some(S=>S.key!=="brand"),b=l.brightness==="light",T={type:"rect",cornerRadius:18,style:"continuous"},C=S=>d?()=>d(S):void 0,P=Gm(n),w=Rs(o,f.x,f.y,Ns,P),D=544-w.bottom-P,A=k?Math.max(96,D):584;return<Zn alignment="topLeading"frame={{width:340,height:544,alignment:"topLeading"}}background={l.bg}clipShape={T}overlay={s?void 0:<Hi cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:b?"rgba(31, 26, 23, 0.08)":"rgba(242, 240, 237, 0.14)",strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}>
      {}
      {e==="photo"?r&&h?<Zn frame={m}clipped={!0}>
            <Mo image={r}resizable={!0}frame={h}/>
          </Zn>:<Zn frame={m}background={l.bg}onTapGesture={c}>
            <Mo systemName="photo"font={44}foregroundStyle={l.fg}opacity={.22}offset={{x:0,y:-64}}/>
          </Zn>:e==="mood"&&t.mood?<Ii mood={t.mood}light={b}poster={!0}showMoodEmojis={!0}paused={u||s}ledgeTop={A}ledgeInset={w.x}ledgeRadius={18}/>:<Zn alignment="topLeading"frame={{width:340,height:544,alignment:"topLeading"}}clipped={!0}>
          <Qm frame={{width:340,height:544}}allowsHitTesting={!1}draw={(S,x)=>{S.fillStyle=l.bg,S.fillRect(0,0,x.width,x.height);let E=x.width*.34,R=x.height*.4,W=S.createRadialGradient(E,R,0,E,R,220);W.addColorStop(0,b?"rgba(216, 111, 50, 0.26)":"rgba(232, 121, 58, 0.26)"),W.addColorStop(1,"rgba(216, 111, 50, 0)"),S.fillStyle=W,S.fillRect(0,0,x.width,x.height)}}/>
          <Nr font={272}fontWeight="heavy"fontWidth="condensed"kerning={-16}fixedSize={!0}lineLimit={1}foregroundStyle={l.accent}opacity={b?.42:.4}offset={{x:2,y:44}}>
            {String(t.day)}
          </Nr>
        </Zn>}

      {}
      {y?<Zn frame={{width:36,height:36}}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Hi cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:"rgba(255, 255, 255, 0.24)",strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0,0,0,0.18)",radius:6,y:2}}offset={{x:14,y:14}}onTapGesture={C("brand")}>
          <Yr size={36}palette={l}/>
        </Zn>:null}

      {}
      {e==="photo"&&r&&!s&&c?<Rr frame={{width:340}}padding={{top:14,trailing:14}}>
          <Tc/>
          <Li action={c}buttonStyle="plain">
            <Zn frame={{width:32,height:32}}background={<Ft palette={l}radius={16}/>}>
              <Mo systemName="arrow.clockwise"font={15}fontWeight="semibold"foregroundStyle={l.fg}/>
            </Zn>
          </Li>
        </Rr>:null}

      {}
      {k?<Ms alignment="leading"spacing={6}padding={{horizontal:16,vertical:14}}frame={{width:Ns,alignment:"leading"}}background={s?b?"rgba(255, 255, 255, 0.88)":"rgba(29, 29, 40, 0.88)":void 0}glassEffect={s?void 0:{glass:UIGlass.regular().tint(b?"rgba(255, 255, 255, 0.64)":"rgba(29, 29, 40, 0.56)").interactive(!0),shape:{type:"rect",cornerRadius:18,style:"continuous"}}}clipShape={T}overlay={<Hi cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:b?"rgba(31, 26, 23, 0.07)":"rgba(255, 255, 255, 0.18)",strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:b?"rgba(0, 0, 0, 0.10)":"rgba(0, 0, 0, 0.38)",radius:18,y:10}}offset={{x:w.x,y:D}}highPriorityGesture={i?Sc({minDistance:6}).onChanged(S=>{a?.(!0),p({x:S.translation.width,y:S.translation.height})}).onEnded(S=>{let x=Rs(o,S.translation.width,S.translation.height,Ns,P);i(x),p({x:0,y:0}),a?.(!1)}):void 0}>
          {n.filter(S=>S.key==="date"||S.key==="name").map(S=><Nr key={S.key}font={S.key==="date"?12:20}lineLimit={2}foregroundStyle={S.key==="date"?l.muted:l.fg}fontWeight="heavy"onTapGesture={C(S.key)}>
                {S.value}
              </Nr>)}
          {v.length?<Rr alignment="bottom"spacing={10}>
              {v.map(S=><Rr key={S.key}alignment="bottom"spacing={2}onTapGesture={C(S.key)}>
                  <Nr font={v.length>4?17:21}lineLimit={1}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={l.fg}>
                    {S.value}
                  </Nr>
                  <Nr font={10.5}fontWeight="bold"lineLimit={1}foregroundStyle={l.muted}padding={{bottom:2}}>
                    {S.unit??""}
                  </Nr>
                </Rr>)}
            </Rr>:null}
          {n.filter(S=>S.key==="note").map(S=><Nr key={S.key}font={13}lineLimit={3}foregroundStyle={l.fg}onTapGesture={C(S.key)}>
                {S.value}
              </Nr>)}
        </Ms>:null}
    </Zn>}function Ec({record:e,sessions:t,locale:n,palette:r,onClose:o,paused:i}){let a=e.mood?["date","mood","photo"]:["date","photo"],[l,u]=Kn(e.mood?1:0),[s,d]=Kn(0),[c,f]=Kn(!1),[p,m]=Kn({mood:[],date:[],photo:[]}),[h,y]=Kn({mood:Mi,date:Mi,photo:Mi}),[v,k]=Kn(null),[b,T]=Kn(""),[C,P]=Kn(!1),[w,D]=Kn(!1),A=jm(!1);Jm(()=>{A.current=!1},[l]);let S=a[l]??a[0],x=Vm(e,t,n),E=p[S]??[],R=x.filter(H=>!E.includes(H.key)),W=r.brightness==="light";function M(H){let _=Math.max(0,Math.min(a.length-1,H));_!==l&&(HapticFeedback.selection(),u(_),f(!1),P(!1),T(""))}function Y(H){HapticFeedback.selection(),P(!1),T(""),m(_=>{let j=_[S]??[],Le=j.includes(H)?j.filter(q=>q!==H):[...j,H];return{..._,[S]:Le}})}async function U(){try{let H=await Photos.pick({limit:1});if(H&&H.length>0){let _=await H[0].uiImage();_&&_.width>0&&_.height>0&&(k(_),P(!1),T(""))}}catch{T(Z(n,"未选择照片","No photo selected","写真が選択されていません"))}}async function I(){if(w||S==="photo"&&!v)return;D(!0),P(!1),T("");let H=!1;try{let _=await Ym.toUIImage(<Ac kind={S}record={e}visible={R}photoImage={v}anchor={h[S]??Mi}palette={r}paused={!0}exporting={!0}/>,{scale:1080/340}),j=Data.fromPNG(_);if(!j){T(Z(n,"无法生成海报图片","Couldn't create the poster image","ポスター画像を生成できませんでした"));return}if(H=!0,!await Photos.savePhoto(j))throw new Error(Z(n,"相册未能保存这张图片","Photos couldn't save this image","写真に画像を保存できませんでした"));P(!0)}catch(_){let j=H?Photos.authorizationStatus("addOnly"):null;if(j==="denied"||j==="restricted")T(Z(n,"请在系统设置中允许 Scripting 添加照片","Allow Scripting to add photos in system settings","システム設定でScriptingによる写真の追加を許可してください"));else{let Le=_ instanceof Error?_.message:String(_),q=H?Z(n,"保存到相册失败","Couldn't save to Photos","写真への保存に失敗しました"):Z(n,"生成海报失败","Couldn't render the poster","ポスターの生成に失敗しました");T(`${q}：${Le}`)}return}finally{D(!1)}HapticFeedback.lightImpact()}let J=s!==0?ec(l,s,l,a.length):l,V=a.map((H,_)=>({k:H,idx:_,absDist:Math.abs(_-J)})).sort((H,_)=>_.absDist-H.absDist),Se=w||S==="photo"&&!v;return<Ms spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
      {}
      <Rr padding={{horizontal:20,top:14,bottom:8}}frame={{maxWidth:"infinity"}}>
        <Li action={o}buttonStyle="plain">
          <Mo systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={r.fg}/>
        </Li>

        <Tc/>

        <Li action={I}disabled={Se}buttonStyle="plain">
          <Rr spacing={6}padding={{leading:13,trailing:17}}frame={{height:40}}background={<Ft palette={r}radius={20}/>}opacity={Se?.42:1}>
            <Mo systemName={C?"checkmark":"arrow.down.to.line"}font={15}fontWeight="bold"foregroundStyle={C?r.success:r.fg}/>
            <Nr font={15}fontWeight="heavy"foregroundStyle={r.fg}>
              {w?g(n,"sharePosterSaving"):C?g(n,"sharePosterSavedSemantics"):g(n,"sharePosterSaveShort")}
            </Nr>
          </Rr>
        </Li>
      </Rr>

      {}
      <Um frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        {H=>{let _=$d(H.size.width,H.size.height);return<Zn frame={{width:H.size.width,height:H.size.height}}background="rgba(0,0,0,0.001)"gesture={Sc({minDistance:8}).onChanged(j=>{A.current||(c&&f(!1),d(j.translation.width))}).onEnded(j=>{if(A.current)return;let Le=tc(l,j.translation.width,j.velocity?.width??0,a.length);d(0),M(Le)})}>
              {V.map(({k:j,idx:Le})=>{let q=Le===l,St=_d(Le-J),Nn=c&&!q?St.dx*.3:St.dx,Pn=c&&!q?St.dy*.5:St.dy,tr=c&&!q?St.rotDeg*.4:St.rotDeg,en=q&&c?_*1.06:_,N=p[j]??[],be=x.filter(Oe=>!N.includes(Oe.key));return<Zn key={j}offset={{x:Nn*_,y:Pn*_}}opacity={St.opacity}animation={s===0&&!i?{animation:Animation.spring({response:.34,dampingFraction:.72}),value:`${l}-${c}`}:void 0}onTapGesture={q?()=>{j==="photo"&&!v?U():f(!c)}:c?()=>f(!1):()=>M(Le)}>
                    <Zn rotationEffect={tr}shadow={{color:W?"rgba(0,0,0,0.16)":"rgba(0,0,0,0.52)",radius:q?28:16,y:q?14:8}}>
                      <Zn scaleEffect={en}>
                        <Ac kind={j}record={e}visible={be}photoImage={v}anchor={h[j]??Mi}onAnchorChange={q?Oe=>{P(!1),T(""),y(Ce=>({...Ce,[j]:Oe}))}:void 0}onCardDraggingChange={q?Oe=>{A.current=Oe}:void 0}palette={r}paused={i||!q}onRemove={q?Y:void 0}onPickPhoto={q&&j==="photo"?U:void 0}/>
                      </Zn>
                    </Zn>
                  </Zn>})}
            </Zn>}}
      </Um>

      {}
      <Ms spacing={10}padding={{horizontal:20,top:6,bottom:22}}frame={{maxWidth:"infinity",minHeight:76}}>
        {a.length>1?<Rr spacing={6}>
            {a.map((H,_)=>{let j=_===l;return<Li key={H}action={()=>M(_)}buttonStyle="plain">
                  <Hi cornerRadius={999}fill={r.fg}opacity={j?.65:.22}frame={{width:j?16:5,height:5}}/>
                </Li>})}
          </Rr>:null}

        {b?<Nr font={12}foregroundStyle={r.danger}>
            {b}
          </Nr>:null}

        {E.length>0?<Xm axes="horizontal"frame={{height:36}}>
          <Rr spacing={6}>
            {x.filter(H=>E.includes(H.key)).map(H=><Li key={H.key}buttonStyle="plain"action={()=>Y(H.key)}>
                  <Rr spacing={3}padding={{leading:12,trailing:10}}frame={{height:30}}clipShape={{type:"capsule",style:"continuous"}}overlay={<Hi cornerRadius={999}fill="clear"stroke={{shapeStyle:W?"rgba(31,26,23,0.14)":"rgba(242,240,237,0.14)",strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                    <Nr font={13}fontWeight="bold"foregroundStyle={r.muted}>
                      {g(n,H.label)}
                    </Nr>
                    <Mo systemName="plus"font={11}fontWeight="bold"foregroundStyle={r.muted}/>
                  </Rr>
                </Li>)}
          </Rr>
          </Xm>:null}
      </Ms>
    </Ms>}var Pp=Array.from({length:7},()=>({size:{type:"flexible",min:0,max:"infinity"},spacing:0,alignment:"center"}));function Ra(e){return String(e).padStart(2,"0")}function Dp(e,t){return new Date(e,t,0).getDate()}function Bp({children:e,background:t,dark:n,paused:r,dateKey:o,onTap:i,onShare:a}){let[l,u]=Dt(null),s=Cc(void 0),d=h=>{r||(s.current!=null&&clearTimeout(s.current),u({point:h,start:Date.now()}))},c=()=>{if(r)return;let h=Date.now();u(y=>y&&y.release==null?{...y,release:h}:y),s.current!=null&&clearTimeout(s.current),s.current=setTimeout(()=>u(null),140)},f=Cc({onTap:i,onShare:a});f.current={onTap:i,onShare:a};let p=Sp(()=>Cd(d,c,()=>f.current.onTap?.(),a?()=>f.current.onShare?.():void 0),[o,r,!!a,!!i]);Ho(()=>(u(null),()=>{p.cancel(),s.current!=null&&clearTimeout(s.current)}),[p]);let m=parseInt(_m.systemVersion,10)>=18?{onTouchGesture:{onEvent:p.onEvent}}:{onTapGesture:i,onLongPressGesture:{perform:()=>{c(),a?.()},onPressingChanged:h=>h?d():c()}};return<Gt alignment="leading"spacing={0}padding={{horizontal:20,vertical:18}}frame={{maxWidth:"infinity",alignment:"leading"}}background={<Sr>
          {t}
          {l&&!r?<Ap opaque={!1}allowsHitTesting={!1}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}draw={(h,{width:y,height:v})=>{let{x:k,y:b,radius:T,alpha:C}=Pd(l,y,v,Date.now()),P=h.createRadialGradient(k,b,0,k,b,T);P.addColorStop(0,n?"rgba(0,0,0,0.46)":"rgba(31,26,23,0.22)"),P.addColorStop(.8,n?"rgba(0,0,0,0.34)":"rgba(31,26,23,0.15)"),P.addColorStop(1,"rgba(0,0,0,0)"),h.globalAlpha=C,h.fillStyle=P,h.fillRect(0,0,y,v)}}/>:null}
        </Sr>}contentShape={{type:"rect",cornerRadius:28,style:"continuous"}}{...m}>
      {e}
    </Gt>}function Dc({dataRevision:e,selectedDateKey:t,onSelectDate:n,openPosterRequested:r,onOpenPosterRequestHandled:o,activeSessionSummary:i,showCalendar:a,onToggleShowCalendar:l,repo:u,locale:s,palette:d,weatherPaused:c,onOpenActiveWorkout:f,onDataChanged:p}){let[m,h]=t.split("-").map(Number),[y,v]=Dt(m||new Date().getFullYear()),[k,b]=Dt(h||new Date().getMonth()+1),[T,C]=Dt(!1),[P,w]=Dt(!1),[D,A]=Dt(!1);Ho(()=>{r&&(A(!0),o())},[r]);let[S,x]=Dt(()=>new Map),[E,R]=Dt(()=>new Map),[W,M]=Dt(null),[Y,U]=Dt(""),[I,J]=Dt(0),V=y===m&&k===h;Ho(()=>{let te=!0;return U(""),u.getMonthRecords(m,h).then(Q=>{te&&x(Q)}).catch(Q=>{te&&U(String(Q))}),()=>{te=!1}},[u,m,h,e,I]),Ho(()=>{if(V||!a)return;let te=!0;return u.getMonthRecords(y,k).then(Q=>{te&&R(Q)}).catch(Q=>{te&&U(String(Q))}),()=>{te=!1}},[u,y,k,V,a,e,I]);let Se=g(s,"homeWeekdays").split(/[,、]/),H=Number(t.slice(-2)),_=Se[(new Date(m,h-1,H).getDay()+6)%7],j=S.get(t)??null,Le=tn(Math.floor(Date.now()/1e3)),q=Dp(y,k),Nn=(new Date(y,k-1,1).getDay()+6)%7,Pn=[];for(let te=0;te<Nn;te++)Pn.push(null);for(let te=1;te<=q;te++)Pn.push(te);for(;Pn.length<42;)Pn.push(null);function tr(te){let Q=k+te,Jt=y;Q<1?(Q=12,Jt-=1):Q>12&&(Q=1,Jt+=1),v(Jt),b(Q)}let en=!j?.mood&&!a;if(Ho(()=>{if(!en)return;let te=!0;return u.latestMood(new Date).then(Q=>{te&&M(Q)}).catch(Q=>{te&&U(String(Q))}),()=>{te=!1}},[u,en,Le,e,I]),Y)return<Wn title={`${Y} ↻`}action={()=>J(te=>te+1)}/>;if(P||D)return<Ip paused={c}key={t}dateKey={t}repo={u}locale={s}palette={d}record={j}poster={D}onPoster={A}onClose={()=>{w(!1),A(!1)}}onChanged={p}/>;let N=j?.mood??(en?W:null),be=t>Le,Oe=!!(i&&t===Le),Ce=!!j,ve=Ce||Oe,$e=!be||ve,nr=g(s,"homeDateMonthDayWeekday",{month:h,day:H,weekday:_}),Wr=Oe?` · ${g(s,"homeInProgress")}`:j?.incomplete?` · ${g(s,"homeIncomplete")}`:"",Vo=ve?j?.dayNames.join(" · ")||i?.dayName||g(s,"homeDefaultRecordName"):g(s,"homeRest"),vo=j?.userNotes?.filter(te=>te.trim().length>0).join(" · ")??"",rr=!!(j&&j.setCount===0&&j.freeRecordCount>0),[Xn,or]=Le.split("-").map(Number),Mn=t!==Le||k!==or||y!==Xn,ko=12;return<Ls frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {te=>{let Q=te.size.width,Jt=te.size.height,Ir=Math.min(132,Jt*.2),Pe=Math.max(0,Math.min(40,(Q-2*(K.pageInset+16))/7));return<Sr>
          <Sr frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={d.bg}ignoresSafeArea={{regions:"container",edges:"all"}}allowsHitTesting={!1}>
            {N&&!a?<Ii key={N}light={d.brightness==="light"}mood={N}paused={c}showMoodEmojis={a}ledgeTop={Jt+te.safeAreaInsets.top}ledgeInset={K.pageInset}/>:null}
          </Sr>
          <Ep tint={d.accent}frame={{maxWidth:"infinity",maxHeight:"infinity"}}ignoresSafeArea={{regions:"container",edges:"top"}}>
            <Sr alignment="topLeading"frame={{width:Q,minHeight:Jt,alignment:"topLeading"}}>
              {a?<Ae font={Math.min(284,Q*.66,Ir*2.15)}fontWeight="black"fontWidth="condensed"fixedSize={!0}foregroundStyle={ve?d.accent:d.fg}opacity={N?0:ve?.32:.07}monospacedDigit={!0}frame={{height:Ir*2}}offset={{x:-6,y:26+te.safeAreaInsets.top}}allowsHitTesting={!1}>
                  {String(H)}
                </Ae>:null}
              <Gt alignment="leading"spacing={K.componentGap}padding={{horizontal:K.pageInset,top:ko+te.safeAreaInsets.top,bottom:28}}frame={{width:Q,alignment:"topLeading"}}>
                <Gt frame={{height:a?Ir:44}}/>

                {}
                {a?<Bp dateKey={t}dark={d.brightness==="dark"}paused={c}background={<Sr>
                          <Ls allowsHitTesting={!1}>
                            {({size:Be})=>{if(!N)return<Gt/>;let O=(Q-Be.width)/2,ke=Jt*.4;return<Sr frame={{width:Q,height:ke+Jt}}offset={{x:-O,y:-ke}}>
                                  <Ii mood={N}light={d.brightness==="light"}paused={c}ledgeTop={ke}heroHeight={Ir}cardHeight={Be.height}ledgeInset={O}/>
                                </Sr>}}
                          </Ls>
                        <Ft palette={d}radius={28}showMood={!!N}/>
                      </Sr>}onTap={Ce?()=>w(!0):Oe?f:void 0}onShare={Ce?()=>A(!0):void 0}>
            <Ae font={12}fontWeight="heavy"foregroundStyle={d.muted}>
              {`${nr}${Wr}`}
            </Ae>

            {$e?<Gt alignment="leading"spacing={14}padding={{top:6}}frame={{maxWidth:"infinity",alignment:"leading"}}>
                <Ae font={24}fontWeight="heavy"lineLimit={2}foregroundStyle={ve?d.fg:d.muted}>
                  {Vo}
                </Ae>

                {j?<Pt alignment="bottom"spacing={20}>
                    {rr?null:<Pt alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={d.fg}>
                          {qi(j.totalVolume)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={d.muted}padding={{bottom:3}}>
                          {g(s,"workoutUnitKg")}
                        </Ae>
                      </Pt>}
                    {rr?null:<Pt alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={d.fg}>
                          {String(j.setCount)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={d.muted}padding={{bottom:3}}>
                          {g(s,"homeMetricSetsUnit")}
                        </Ae>
                      </Pt>}
                    {j.freeRecordCount>0?<Pt alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={d.fg}>
                          {String(j.freeRecordCount)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={d.muted}padding={{bottom:3}}>
                          {g(s,"homeMetricItemsUnit")}
                        </Ae>
                      </Pt>:null}
                    <Pt alignment="bottom"spacing={4}>
                      <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={d.fg}>
                        {String(Math.floor(j.durationSeconds/60))}
                      </Ae>
                      <Ae font={13}fontWeight="heavy"foregroundStyle={d.muted}padding={{bottom:3}}>
                        {g(s,"homeMetricMinutesUnit")}
                      </Ae>
                    </Pt>
                  </Pt>:null}

                {vo.length>0?<Pt padding={{horizontal:14}}frame={{maxWidth:"infinity",height:40,alignment:"leading"}}background={d.segmentedTrack}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                    <Ae font={13}fontWeight="semibold"lineLimit={1}foregroundStyle={d.fg}>
                      {vo}
                    </Ae>
                  </Pt>:null}
              </Gt>:null}
                  </Bp>:null}

                {T?<Ei glass={!!N}palette={d}>
              <Cp title={g(s,"homeCalendar")}value={a}onChanged={l}/>
            </Ei>:null}

          {a?<Gt spacing={0}contentShape={{type:"rect",cornerRadius:26}}simultaneousGesture={$m({minDistance:14,coordinateSpace:"global"}).onEnded(({translation:Be,velocity:O})=>{let ke=Be.width;Math.abs(ke)<Math.max(14,Math.abs(Be.height)*1.5)||!(Math.sign(ke)*O.width>400)&&Math.abs(ke)<Pe*1.2||(HapticFeedback.selection(),tr(ke<0?1:-1))})}>
            <Ei glass={!1}radius={26}padding={16}palette={d}>
              <Pt spacing={10}frame={{minHeight:28}}>
                <Ae font={18}fontWeight="heavy"fontWidth="condensed"foregroundStyle={d.fg}>
                  {g(s,"homeMonthTitle",{year:y,month:k})}
                </Ae>
                <Tr/>
                {Mn?<Wn action={()=>{HapticFeedback.selection();let Be=new Date;v(Be.getFullYear()),b(Be.getMonth()+1),n(Le)}}buttonStyle="plain">
                    <Ae font={12}fontWeight="heavy"foregroundStyle={d.fg}padding={{horizontal:12,vertical:6}}background={d.panel}clipShape={{type:"capsule",style:"continuous"}}overlay={<Bn cornerRadius={999}fill="clear"stroke={{shapeStyle:d.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                      {g(s,"homeToday")}
                    </Ae>
                  </Wn>:null}
                <Pt spacing={14}>
                  <Wn action={()=>{HapticFeedback.selection(),tr(-1)}}buttonStyle="plain">
                    <Lo systemName="chevron.left"font={14}foregroundStyle={d.muted}/>
                  </Wn>
                  <Wn action={()=>{HapticFeedback.selection(),tr(1)}}buttonStyle="plain">
                    <Lo systemName="chevron.right"font={14}foregroundStyle={d.muted}/>
                  </Wn>
                </Pt>
              </Pt>

              <Tp columns={Pp}spacing={0}padding={{top:6}}frame={{maxWidth:"infinity"}}>
                {Se.map(Be=><Ae key={`wd-${Be}`}font={12}fontWeight="bold"foregroundStyle={d.subtle}frame={{height:22}}>
                    {Be.trim()}
                  </Ae>)}
                {Pn.map((Be,O)=>{if(Be==null)return<Ae key={`e-${O}`}frame={{width:Pe,height:46}}>{" "}</Ae>;let ke=`${y}-${Ra(k)}-${Ra(Be)}`,Rt=ke===t,Ln=ke===Le,Fe=ke>Le,Xe=(V?S:E).get(ke),Ke=!!(Xe&&(Xe.sessionCount>0||Xe.setCount>0||Xe.freeRecordCount>0));return<Wn key={ke}action={()=>{Rt||(HapticFeedback.selection(),n(ke))}}buttonStyle="plain"frame={{height:46}}>
                      <Sr frame={{width:Pe,height:Pe}}background={Rt?d.fg:"clear"}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}overlay={!Rt&&Ln?<Bn cornerRadius={12}style="continuous"fill="clear"stroke={{shapeStyle:d.brightness==="light"?"rgba(31, 26, 23, 0.40)":"rgba(242, 240, 237, 0.40)",strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>:void 0}>
                        <Ae font={15}fontWeight={Rt||Ln?"heavy":"semibold"}foregroundStyle={Rt?d.bg:Fe?d.subtle:d.fg}monospacedDigit={!0}>
                          {String(Be)}
                        </Ae>
                        {!Rt&&Ke?<Gt frame={{maxHeight:"infinity"}}padding={{bottom:4}}>
                            <Tr/>
                            <Zm fill={d.accent}frame={{width:5,height:5}}/>
                          </Gt>:null}
                      </Sr>
                    </Wn>})}
              </Tp>
            </Ei>
            </Gt>:null}

          {i?<Wn action={f}buttonStyle="plain">
              <Ei glass={!!N}palette={d}>
                <Pt>
                  <Lo systemName="bolt.fill"foregroundStyle={d.accent}/>
                  <Ae font={jn.cardTitle}fontWeight="bold"foregroundStyle={d.fg}>
                    {`${g(s,"homeInProgress")} · ${i.dayName}`}
                  </Ae>
                  <Tr/>
                  <Ae font={jn.bodyMuted}fontWeight="semibold"foregroundStyle={d.accent}>
                    {Z(s,"继续 ›","Resume ›","続ける ›")}
                  </Ae>
                </Pt>
                <Ae font={jn.bodyMuted}foregroundStyle={d.muted}monospacedDigit={!0}>
                  {Z(s,`已完成 ${i.doneSets} / ${i.totalSets} 组`,`${i.doneSets} / ${i.totalSets} sets done`,`${i.doneSets} / ${i.totalSets} セット完了`)}
                </Ae>
              </Ei>
            </Wn>:null}
            </Gt>
            <Pt padding={{top:ko+te.safeAreaInsets.top,horizontal:K.pageInset}}>
              <Tr/>
              <Wn action={()=>{HapticFeedback.selection(),C(!T)}}buttonStyle="plain">
                <Sr frame={{width:44,height:44}}>
                  <Lo systemName="gearshape"font={19}foregroundStyle={d.muted}/>
                </Sr>
              </Wn>
            </Pt>
          </Sr>
        </Ep>
        </Sr>}}
    </Ls>}function Ip({paused:e,dateKey:t,repo:n,locale:r,palette:o,record:i,poster:a,onPoster:l,onClose:u,onChanged:s}){let[d,c]=Dt(null),[f,p]=Dt("");async function m(){try{let v=await n.listSessionsForDate(t);c(v),v.length||u()}catch(v){p(String(v))}}if(Ho(()=>{m()},[t]),!d||f)return<Gt spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        <Wn title={Z(r,"返回","Back","戻る")}action={()=>{l(!1),u()}}/>
        <Ae foregroundStyle={o.muted}>
          {f||Z(r,"正在读取训练记录…","Loading workout records…","トレーニング記録を読み込み中…")}
        </Ae>
      </Gt>;let h=d.find(v=>v.session.mood)?.session.mood??null,y=i?{...i,mood:i.mood??h}:null;return a&&y?<Ec paused={e}record={y}sessions={d}locale={r}palette={o}onClose={()=>l(!1)}/>:<Rp paused={e}dateKey={t}sessions={d}repo={n}locale={r}palette={o}onClose={u}onOpenPoster={i?()=>l(!0):void 0}onChanged={async()=>{await Promise.all([m(),s()])}}/>}function Ia(e){let t=new Date(e*1e3);return{h:Ra(t.getHours()),m:Ra(t.getMinutes())}}function Pc(e,t,n){let r=new Date(e*1e3),o=Math.max(0,Math.min(23,parseInt(t,10)||0)),i=Math.max(0,Math.min(59,parseInt(n,10)||0));return r.setHours(o,i,0,0),Math.floor(r.getTime()/1e3)}function Rp({paused:e=!1,dateKey:t,sessions:n,repo:r,locale:o,palette:i,onClose:a,onOpenPoster:l,onChanged:u}){let[s,d]=Dt(""),[c]=Dt(()=>({busy:!1})),[f,p]=Dt(!1),[m,h]=Dt({}),[y,v]=Dt({}),k=Da(e);function b(x){if(m[x.id])return m[x.id];let E=Ia(x.startedAt),R=Ia(x.endedAt??x.startedAt);return{startH:E.h,startM:E.m,endH:R.h,endM:R.m,note:x.note,mood:x.mood}}function T(x,E){let R=b(x);h(W=>({...W,[x.id]:{...R,...E}}))}function C(x){return y[x.id]?y[x.id]:{weight:x.hasActualValues&&x.actualWeight==null?"":String(x.weight),reps:x.hasActualValues&&x.actualReps==null?"":String(x.reps),duration:x.hasActualValues&&x.actualDurationSeconds==null?"":String(x.durationSeconds),rest:x.restSeconds!=null?String(x.restSeconds):"",note:x.note}}function P(x,E){let R=C(x);v(W=>({...W,[x.id]:{...R,...E}}))}async function w(){if(!c.busy){c.busy=!0,p(!0),d("");try{let x=[];for(let{session:E,logs:R}of n){if(E.endedAt==null)continue;let W={sessionId:E.id,logs:[]},M=m[E.id];if(M){let Y=Pc(E.startedAt,M.startH,M.startM),U=E.endedAt!=null?Pc(Y,M.endH,M.endM):null;if(U!=null&&U<Y){let Se=new Date(U*1e3);Se.setDate(Se.getDate()+1),U=Math.floor(Se.getTime()/1e3)}let I=Ia(E.startedAt),J=Ia(E.endedAt),V=I.h!==M.startH||I.m!==M.startM||J.h!==M.endH||J.m!==M.endM;if(![M.startH,M.endH,M.startM,M.endM].every((Se,H)=>/^\d{1,2}$/.test(Se)&&Number(Se)<(H<2?24:60)))throw new Error(Z(o,"请检查起止时间","Check workout times","時刻を確認してください"));W.meta={startedAt:V?Y:E.startedAt,endedAt:V?U:E.endedAt,note:M.note,mood:M.mood}}for(let Y of R){if(!y[Y.id])continue;let U=C(Y),I=(H,_=!1)=>{let j=H.trim();if(!j)return null;if(!(_?/^\d+(\.\d+)?$/:/^\d+$/).test(j)||Number(j)>Number.MAX_SAFE_INTEGER)throw new Error(`${Y.exerciseName}: ${Z(o,"请检查数值","Invalid number","数値を確認してください")}`);return Number(j)},J=I(U.weight,!0),V=I(U.reps),Se=I(U.duration);W.logs.push({...Y,weight:J??0,reps:V??0,durationSeconds:Se??0,actualWeight:J,actualReps:Y.recordMode==="free"?null:V,actualDurationSeconds:Y.recordMode==="free"?Se:null,restSeconds:I(U.rest),note:U.note,noteEdited:Y.noteEdited||U.note!==Y.note})}(W.meta||W.logs.length)&&x.push(W)}await r.saveHistory(x),h({}),v({}),HapticFeedback.lightImpact(),await u()}catch(x){d(String(x))}finally{c.busy=!1,p(!1)}}}let[,D,A]=t.split("-"),S=Z(o,`${Number(D)}月${Number(A)}日训练记录`,`${Number(D)}/${Number(A)} Workout`,`${Number(D)}月${Number(A)}日の記録`);return<Ls frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {x=>{let E=x.size.width,R=Math.max(0,E-(K.pageInset+18)*2);return<Sr alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={i.bg}>
            <Gt spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={i.bg}>
      {}
      <Pt spacing={14}padding={{horizontal:K.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={i.bg}>
        <Wn action={a}buttonStyle="plain">
          <Lo systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={i.fg}/>
        </Wn>
        <Tr/>
        <Ae font={17}fontWeight="bold"foregroundStyle={i.fg}>
          {S}
        </Ae>
        <Tr/>
        {l?<Wn action={l}buttonStyle="plain">
            <Lo systemName="square.and.arrow.up"font={17}foregroundStyle={i.fg}/>
          </Wn>:null}
        <Wn action={w}disabled={f}buttonStyle="plain">
          <Ae font={15}fontWeight="bold"foregroundStyle={f?i.muted:i.accent}>
            {f?g(o,"homeSaving"):Z(o,"保存","Save","保存")}
          </Ae>
        </Wn>
      </Pt>

      {s?<Ae foregroundStyle={i.danger}>{s}</Ae>:null}
      <Ct palette={i}>
        <Gt disabled={f}alignment="leading"spacing={K.componentGap}padding={{horizontal:K.pageInset,top:4,bottom:36}}>
          {n.map(({session:W,logs:M})=>{if(W.endedAt==null)return<Ae key={W.id}foregroundStyle={i.muted}>{Z(o,"进行中的训练请返回训练页修改","Edit ongoing sessions in Workout","進行中の記録はトレーニング画面で編集してください")}</Ae>;let Y=b(W),U=[];for(let I of M){let J=`${I.actionIndex}:${I.exerciseName}`,V=U.find(Se=>Se.key===J);V?V.logs.push(I):U.push({key:J,name:I.exerciseName,logs:[I]})}return<Ei key={W.id}radius={24}padding={18}palette={i}>
                {}
                <Pt spacing={6}>
                  <Ar title="HH"prompt="00"value={Y.startH}onChanged={I=>T(W,{startH:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Bn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                  <Ae font={15}fontWeight="bold"foregroundStyle={i.muted}>
                    :
                  </Ae>
                  <Ar title="MM"prompt="00"value={Y.startM}onChanged={I=>T(W,{startM:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Bn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                  {W.endedAt!=null?<Pt spacing={6}>
                      <Ae font={15}fontWeight="bold"foregroundStyle={i.fg}padding={{horizontal:2}}>
                        -
                      </Ae>
                      <Ar title="HH"prompt="00"value={Y.endH}onChanged={I=>T(W,{endH:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Bn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                      <Ae font={15}fontWeight="bold"foregroundStyle={i.muted}>
                        :
                      </Ae>
                      <Ar title="MM"prompt="00"value={Y.endM}onChanged={I=>T(W,{endM:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Bn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                    </Pt>:null}
                  <Tr/>
                </Pt>

                {}
                <Ri value={Y.mood}onChanged={I=>T(W,{mood:I})}onBurst={(I,J)=>k.trigger(I,J,140)}barWidth={R}horizontalOffset={K.pageInset+18}palette={i}locale={o}reduceMotion={e}/>

                {}
                <Ar title={Z(o,"训练备注","Workout Note","トレーニングメモ")}prompt={Z(o,"训练备注","Workout note","トレーニングメモ")}value={Y.note}onChanged={I=>T(W,{note:I})}font={14}foregroundStyle={i.fg}padding={{vertical:4}}/>

                {}
                {M.length===0?<Gt alignment="leading"spacing={8}padding={{top:6}}>
                    <Ae font={13}foregroundStyle={i.muted}>
                      {Z(o,"该场次暂无组记录。","No sets logged yet.","まだセット記録がありません。")}
                    </Ae>

                  </Gt>:<Gt alignment="leading"spacing={16}padding={{top:4}}frame={{maxWidth:"infinity"}}>
                    {U.map((I,J)=><Gt key={I.key}alignment="leading"spacing={10}frame={{maxWidth:"infinity",alignment:"leading"}}>
                        {J>0?<Bn cornerRadius={0}fill={i.border}frame={{maxWidth:"infinity",height:.5}}/>:null}
                        <Pt frame={{maxWidth:"infinity"}}>
                          <Ae font={18}fontWeight="heavy"foregroundStyle={i.fg}>
                            {Hn(I.name,o)}
                          </Ae>
                          <Tr/>
                          <Ae font={12}foregroundStyle={i.muted}monospacedDigit={!0}>
                            {Z(o,`${I.logs.length} 组记录`,`${I.logs.length} sets`,`${I.logs.length} セット`)}
                          </Ae>
                        </Pt>

                        {I.logs.map(V=>{let Se=C(V);return<Gt key={V.id}alignment="leading"spacing={8}padding={12}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(i)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Bn cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}>
                              <Pt spacing={8}>
                                <Ae font={13}fontWeight="heavy"foregroundStyle={i.fg}monospacedDigit={!0}padding={{horizontal:10,vertical:6}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Bn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  {String(V.setIndex)}
                                </Ae>

                                <Pt spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Bn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Ar title="kg"prompt="0"value={Se.weight}onChanged={H=>P(V,{weight:H})}keyboardType="decimalPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:42}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {g(o,"workoutUnitKg")}
                                  </Ae>
                                </Pt>

                                <Ae font={13}foregroundStyle={i.muted}>
                                  ×
                                </Ae>

                                <Pt spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Bn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Ar title={V.recordMode==="free"?"s":"reps"}prompt="0"value={V.recordMode==="free"?Se.duration:Se.reps}onChanged={H=>V.recordMode==="free"?P(V,{duration:H}):P(V,{reps:H})}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:34}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {V.recordMode==="free"?g(o,"workoutUnitSeconds"):g(o,"workoutUnitReps")}
                                  </Ae>
                                </Pt>

                                <Pt spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Bn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Ar title="rest"prompt="0"value={Se.rest}onChanged={H=>P(V,{rest:H})}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {g(o,"workoutUnitSeconds")}
                                  </Ae>
                                </Pt>

                                <Tr/>
                              </Pt>

                              <Ar title={Z(o,"备注","Note","メモ")}prompt={Z(o,"备注","Note","メモ")}value={Se.note}onChanged={H=>P(V,{note:H})}font={13}foregroundStyle={i.fg}/>
                            </Gt>})}
                      </Gt>)}
                  </Gt>}

                <Gt padding={{top:10}}frame={{maxWidth:"infinity"}}>
                  <Eo title={Z(o,"按住删除此场次","Hold to Delete Session","長押しでこの記録を削除")}locale={o}onConfirm={async()=>{if(!c.busy){c.busy=!0,p(!0),d("");try{await r.deleteSession(W.id),await u()}catch(I){d(String(I))}finally{c.busy=!1,p(!1)}}}}palette={i}/>
                </Gt>
              </Ei>})}
        </Gt>
      </Ct>
      </Gt>
      <Ba controller={k}/>
    </Sr>}}
    </Ls>}import{Button as Ve,Circle as Np,DragGesture as Mp,HStack as Ue,Image as Zt,LazyVGrid as Lp,Menu as Hp,RoundedRectangle as Ic,Spacer as Ut,Text as X,TextField as $n,VStack as Te,ZStack as Nt,useEffect as Op,useState as We}from"scripting";var Wp=Array.from({length:2},()=>({size:{type:"flexible",min:100,max:"infinity"},spacing:10,alignment:"center"})),_n=160;function Hs(e,t){return`${e}-${t}`}function Rc(e,t){return`yours_plan_week_fold_${e.syncId||String(e.id)}_${t}`}function Bc(e){let t=[];try{for(let n=1;n<=e.totalWeeks;n++)Storage.get(Rc(e,n))===!0&&t.push(n)}catch{}return t}function Fp(e,t,n){try{Storage.set(Rc(e,t),n)}catch{}}function zp(e){return e==null||!Number.isFinite(e)?"":Number.isInteger(e)?String(e):e.toFixed(1)}function Nc(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Os(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.08)"}function Mc(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.28)":"rgba(0, 0, 0, 0.56)"}function Et({radius:e,color:t,lineWidth:n=1}){return<Ic cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:t,strokeStyle:{lineWidth:n}}}allowsHitTesting={!1}/>}function Qp({routine:e,subtitle:t,palette:n,locale:r,onOpen:o,onEdit:i,onToggleArchive:a,onRequestDelete:l}){let[u,s]=We(0),[d,c]=We(!1),[f,p]=We(0);function m(){s(0),c(!1),p(0)}return<Nt alignment="trailing"frame={{maxWidth:"infinity",minHeight:110}}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}>
      {}
      <Ue spacing={0}frame={{width:_n,minHeight:110}}>
        <Ve action={()=>{m(),i()}}buttonStyle="plain"frame={{width:_n/2,maxHeight:"infinity"}}>
          <Te spacing={4}frame={{width:_n/2,minHeight:110}}background={n.accent}>
            <Zt systemName="pencil"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"/>
            <X font={12}fontWeight="bold"foregroundStyle="#FFFFFF">
              {g(r,"commonEdit")}
            </X>
          </Te>
        </Ve>
        <Ve action={()=>{m(),l()}}buttonStyle="plain"frame={{width:_n/2,maxHeight:"infinity"}}>
          <Te spacing={4}frame={{width:_n/2,minHeight:110}}background={n.danger}>
            <Zt systemName="trash"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"/>
            <X font={12}fontWeight="bold"foregroundStyle="#FFFFFF">
              {g(r,"commonDelete")}
            </X>
          </Te>
        </Ve>
      </Ue>

      {}
      <Ue alignment="center"spacing={12}padding={16}frame={{maxWidth:"infinity",minHeight:110,alignment:"leading"}}background={De(n)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={n.border}/>}offset={{x:u,y:0}}animation={d||u===0?{animation:Animation.smooth({duration:.18}),value:u}:void 0}onTapGesture={()=>{d?m():o()}}gesture={Mp({minDistance:12}).onChanged(h=>{let y=h.translation.width,v=h.translation.height;if(Math.abs(y)<Math.abs(v)&&!d)return;let k=Math.max(-_n,Math.min(0,f+y));s(k)}).onEnded(h=>{let v=Math.max(-_n,Math.min(0,f+h.translation.width))<-_n*.45;c(v),s(v?-_n:0),p(v?-_n:0)})}>
        <Te alignment="leading"spacing={4}frame={{maxWidth:"infinity",alignment:"leading"}}>
          <X font={18}fontWeight="heavy"lineLimit={2}foregroundStyle={n.fg}>
            {e.name}
          </X>
          <X font={13}lineLimit={2}foregroundStyle={n.muted}>
            {t}
          </X>
        </Te>

        <Hp label={<Nt frame={{width:32,height:32}}>
              <Zt systemName="ellipsis"font={17}foregroundStyle={n.muted}/>
            </Nt>}>
          <Ve title={g(r,"commonEdit")}action={()=>{m(),i()}}/>
          <Ve title={e.archived?g(r,"planRestoreActive"):g(r,"planArchive")}action={()=>{m(),a()}}/>
          <Ve title={g(r,"commonDelete")}role="destructive"action={()=>{m(),l()}}/>
        </Hp>
      </Ue>
    </Nt>}function Lc({routines:e,repo:t,exercises:n,locale:r,palette:o,onStartDay:i,onChanged:a}){let[l,u]=We("active"),[s,d]=We(null),[c,f]=We(null),[p,m]=We(null),[h,y]=We(null),v=e.filter(b=>l==="archived"?b.archived:!b.archived);async function k(b){try{if(!b){f({name:g(r,"planNewName"),totalWeeks:4,daysPerWeek:4,archived:!1,completedWeeks:[],days:{}});return}let T=await t.listDaysForRoutine(b.id),C={};for(let P of T)C[Hs(P.week,P.day)]={week:P.week,day:P.day,name:P.name,actions:P.actions.map(w=>({...w}))};f({id:b.id,syncId:b.syncId,name:b.name,totalWeeks:b.totalWeeks,daysPerWeek:b.daysPerWeek,archived:b.archived,completedWeeks:[...b.completedWeeks],days:C})}catch(T){y(g(r,"planLocalSaveFailed",{error:T instanceof Error?T.message:String(T)}))}}if(c)return<Yp initial={c}saveError={h}exercises={n}locale={r}palette={o}onCancel={()=>f(null)}onSave={async b=>{y(null);try{let T=Object.values(b.days).map(C=>({week:C.week,day:C.day,name:C.name,actions:C.actions}));await t.saveRoutine({id:b.id,syncId:b.syncId,name:b.name.trim()||g(r,"planNewName"),totalWeeks:b.totalWeeks,daysPerWeek:b.daysPerWeek,archived:b.archived,completedWeeks:b.completedWeeks,days:T}),f(null),y(null),await a()}catch(T){y(g(r,"planLocalSaveFailed",{error:T instanceof Error?T.message:String(T)}))}}}/>;if(s){let b=e.find(T=>T.id===s.id)??s;return<Up routine={b}repo={t}exercises={n}locale={r}palette={o}onBack={()=>d(null)}onStartDay={i}onChanged={a}/>}return<Nt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      <Ct palette={o}>
        <Te alignment="leading"spacing={0}padding={{horizontal:K.pageInset,top:12,bottom:28}}>
          {}
          <Ue padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
            <X font={28}fontWeight="heavy"foregroundStyle={o.fg}>
              {g(r,"planTitle")}
            </X>
            <Ut/>
            <Ve action={()=>{HapticFeedback.selection(),k()}}buttonStyle="plain">
              <X font={15}fontWeight="bold"foregroundStyle={o.accent}>
                {g(r,"planCreate")}
              </X>
            </Ve>
          </Ue>

          {}
          <Te padding={{bottom:16}}frame={{maxWidth:"infinity"}}>
            <Xr options={[{value:"active",label:g(r,"planActive")},{value:"archived",label:g(r,"planArchived")}]}selected={l}onSelect={b=>u(b)}/>
          </Te>

          {h?<Te padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
              <Te alignment="leading"padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.dangerSoft}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <X font={13}foregroundStyle={o.danger}>
                  {h}
                </X>
              </Te>
            </Te>:null}

          {v.length===0?<Te spacing={10}padding={18}frame={{maxWidth:"infinity"}}background={o.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
              <Nt frame={{width:42,height:42}}background={Os(o)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <Zt systemName="calendar"font={19}foregroundStyle={o.muted}/>
              </Nt>
              <X font={14}foregroundStyle={o.muted}>
                {l==="archived"?g(r,"planNoArchived"):g(r,"planNoActive")}
              </X>
              {l==="active"?<Ve action={()=>{k()}}buttonStyle="plain"padding={{top:4}}>
                  <X font={15}fontWeight="bold"foregroundStyle={o.accent}>
                    {g(r,"planCreate")}
                  </X>
                </Ve>:null}
            </Te>:<Te spacing={12}frame={{maxWidth:"infinity"}}>
              {v.map(b=>{let T=g(r,"planSummary",{weeks:b.totalWeeks,days:b.daysPerWeek}),C=b.scheduledDays>0?g(r,"planScheduledDays",{summary:T,count:b.scheduledDays}):T;return<Qp key={b.id}routine={b}subtitle={C}palette={o}locale={r}onOpen={()=>d(b)}onEdit={()=>{k(b)}}onToggleArchive={async()=>{try{await t.setRoutineArchived(b.id,!b.archived),await a()}catch(P){y(g(r,"planLocalSaveFailed",{error:P instanceof Error?P.message:String(P)}))}}}onRequestDelete={()=>m(b)}/>})}
            </Te>}
        </Te>
      </Ct>

      {}
      {p?<Nt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Mc(o)}onTapGesture={()=>m(null)}>
          <Te alignment="leading"spacing={14}padding={22}frame={{maxWidth:340,alignment:"leading"}}background={o.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}shadow={{color:"rgba(0,0,0,0.22)",radius:24,y:12}}onTapGesture={()=>{}}>
            <X font={19}fontWeight="heavy"foregroundStyle={o.fg}>
              {g(r,"planDeleteTitle")}
            </X>
            <X font={14}foregroundStyle={o.muted}>
              {g(r,"planDeleteMessage",{name:p.name})}
            </X>
            <Ue spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
              <Ut/>
              <Ve action={()=>m(null)}buttonStyle="plain">
                <X font={15}fontWeight="semibold"foregroundStyle={o.muted}padding={{horizontal:12,vertical:8}}>
                  {g(r,"commonCancel")}
                </X>
              </Ve>
              <Ve action={async()=>{let b=p;m(null);try{await t.deleteRoutine(b.id),await a()}catch(T){y(g(r,"planLocalSaveFailed",{error:T instanceof Error?T.message:String(T)}))}}}buttonStyle="plain">
                <X font={15}fontWeight="bold"foregroundStyle={o.danger}padding={{horizontal:12,vertical:8}}>
                  {g(r,"commonDelete")}
                </X>
              </Ve>
            </Ue>
          </Te>
        </Nt>:null}
    </Nt>}function Up({routine:e,repo:t,exercises:n,locale:r,palette:o,onBack:i,onStartDay:a,onChanged:l}){let[u,s]=We([]),[d,c]=We(()=>Bc(e)),[f,p]=We(null),[m,h]=We(null),[y,v]=We(null);async function k(){let w=await t.listDaysForRoutine(e.id);s(w)}Op(()=>{c(Bc(e)),k()},[e.id]);function b(w){HapticFeedback.selection(),c(D=>{let A=!D.includes(w);return Fp(e,w,A),A?[...D,w]:D.filter(S=>S!==w)})}if(f)return<Hc week={f.week}day={f.day}initialName={f.existing?.name||`D${f.day}`}saveError={y}initialActions={f.existing?.actions??[]}exercises={n}locale={r}palette={o}onCancel={()=>p(null)}onSave={async(w,D)=>{v(null);try{await t.saveTrainingDay(e.id,f.week,f.day,w,D),p(null),v(null),await k(),await l()}catch(A){v(g(r,"planLocalSaveFailed",{error:A instanceof Error?A.message:String(A)}))}}}/>;let T=u.filter(w=>w.actions.length>0).length,C=g(r,"planSummary",{weeks:e.totalWeeks,days:e.daysPerWeek}),P=Array.from({length:e.totalWeeks},(w,D)=>D+1);return<Nt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      <Te spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
        {}
        <Ue padding={{horizontal:K.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={o.bg}>
          <Ve action={i}buttonStyle="plain">
            <Nt frame={{width:28,height:28,alignment:"leading"}}>
              <Zt systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={o.fg}/>
            </Nt>
          </Ve>
          <Ut/>
          <X font={17}fontWeight="bold"foregroundStyle={o.fg}>
            {g(r,"planDaySelection")}
          </X>
          <Ut/>
          <Nt frame={{width:28,height:28}}/>
        </Ue>

        <Ct palette={o}>
          <Te alignment="leading"spacing={0}padding={{horizontal:K.pageInset,top:12,bottom:28}}>
            {}
            <Te alignment="leading"spacing={6}padding={18}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(o)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
              <X font={24}fontWeight="heavy"foregroundStyle={o.fg}>
                {e.name}
              </X>
              <X font={14}foregroundStyle={o.muted}>
                {g(r,"planScheduledDays",{summary:C,count:T})}
              </X>
            </Te>

            {y?<Te alignment="leading"padding={{horizontal:14,vertical:10}}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.dangerSoft}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <X font={13}foregroundStyle={o.danger}>
                  {y}
                </X>
              </Te>:null}

            {}
            <Te spacing={12}padding={{top:14}}frame={{maxWidth:"infinity"}}>
              {P.map(w=>{let D=e.completedWeeks.includes(w),A=d.includes(w);return<Te key={w}alignment="leading"spacing={0}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(o)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
                    {}
                    <Ue spacing={0}frame={{maxWidth:"infinity"}}>
                      <Ve buttonStyle="plain"action={()=>b(w)}>
                        <Ue frame={{maxWidth:"infinity",minHeight:44}}contentShape="rect">
                          <X font={17}fontWeight="heavy"foregroundStyle={o.fg}>
                            {g(r,"planWeek",{week:w})}
                          </X>
                          <Ut/>
                        </Ue>
                      </Ve>
                      <Ve action={async()=>{HapticFeedback.selection();try{await t.toggleRoutineWeekCompleted(e.id,w),await l()}catch(S){v(g(r,"planLocalSaveFailed",{error:S instanceof Error?S.message:String(S)}))}}}buttonStyle="plain">
                        <Nt frame={{width:44,height:44}}contentShape="rect">
                          <Zt systemName={D?"checkmark.circle.fill":"circle"}font={21}foregroundStyle={D?o.success:o.muted}/>
                        </Nt>
                      </Ve>
                      <Ve buttonStyle="plain"action={()=>b(w)}>
                        <Zt systemName={A?"chevron.down":"chevron.up"}font={14}fontWeight="semibold"foregroundStyle={o.muted}frame={{width:36,height:44}}contentShape="rect"/>
                      </Ve>
                    </Ue>

                    {}
                    {A?null:<Te spacing={8}padding={{top:10}}frame={{maxWidth:"infinity"}}>
                        {Array.from({length:e.daysPerWeek},(S,x)=>x+1).map(S=>{let x=u.find(M=>M.week===w&&M.day===S),E=!!(x&&x.actions.length>0),R=x?.name||`D${S}`,W=E?x.actions.slice(0,3).map(M=>Hn(M.exerciseName,r)).join(" · "):g(r,"planNoActions");return<Ue key={`${w}-${S}`}alignment="center"spacing={12}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.panel}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={o.border}/>}>
                                <Ue alignment="center"spacing={12}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>p({week:w,day:S,existing:x})}>
                                  {}
                                  <Nt frame={{width:44,height:44}}background={E?Nc(o):Os(o)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                                    <X font={14}fontWeight="heavy"foregroundStyle={E?o.accent:o.muted}>
                                      {`D${S}`}
                                    </X>
                                  </Nt>

                                  <Te alignment="leading"spacing={3}frame={{maxWidth:"infinity",alignment:"leading"}}>
                                    <X font={16}fontWeight="heavy"lineLimit={1}foregroundStyle={o.fg}>
                                      {R}
                                    </X>
                                    <X font={13}lineLimit={1}foregroundStyle={o.muted}>
                                      {W}
                                    </X>
                                  </Te>
                                </Ue>

                                {E?<Ve action={async()=>{if(HapticFeedback.lightImpact(),e.archived){h(x);return}await a(e.id,x.id)}}buttonStyle="plain">
                                    <Nt frame={{width:44,height:44}}>
                                      <Np fill={o.accent}frame={{width:32,height:32}}/>
                                      <Zt systemName="play.fill"font={13}foregroundStyle="#FFFFFF"offset={{x:1,y:0}}/>
                                    </Nt>
                                  </Ve>:<Ve action={()=>p({week:w,day:S,existing:x})}buttonStyle="plain">
                                    <Nt frame={{width:44,height:44}}>
                                      <Zt systemName="plus.circle"font={24}foregroundStyle={o.muted}/>
                                    </Nt>
                                  </Ve>}
                              </Ue>})}
                      </Te>}
                  </Te>})}
            </Te>
          </Te>
        </Ct>
      </Te>

      {}
      {m?<Nt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Mc(o)}onTapGesture={()=>h(null)}>
          <Te alignment="leading"spacing={14}padding={22}frame={{maxWidth:340,alignment:"leading"}}background={o.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}shadow={{color:"rgba(0,0,0,0.22)",radius:24,y:12}}onTapGesture={()=>{}}>
            <X font={19}fontWeight="heavy"foregroundStyle={o.fg}>
              {g(r,"planRestoreArchivedTitle")}
            </X>
            <X font={14}foregroundStyle={o.muted}>
              {g(r,"planRestoreArchivedMessage")}
            </X>
            <Ue spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
              <Ut/>
              <Ve action={()=>h(null)}buttonStyle="plain">
                <X font={15}fontWeight="semibold"foregroundStyle={o.muted}padding={{horizontal:12,vertical:8}}>
                  {g(r,"commonCancel")}
                </X>
              </Ve>
              <Ve action={async()=>{let w=m;h(null),await t.setRoutineArchived(e.id,!1),await l(),await a(e.id,w.id)}}buttonStyle="plain">
                <X font={15}fontWeight="bold"foregroundStyle={o.accent}padding={{horizontal:12,vertical:8}}>
                  {g(r,"planRestoreActive")}
                </X>
              </Ve>
            </Ue>
          </Te>
        </Nt>:null}
    </Nt>}function Yp({saveError:e,initial:t,exercises:n,locale:r,palette:o,onCancel:i,onSave:a}){let[l,u]=We(t.name),[s,d]=We(String(t.totalWeeks)),[c,f]=We(String(t.daysPerWeek)),[p,m]=We(t.totalWeeks),[h,y]=We(t.daysPerWeek),[v,k]=We(t.days),[b,T]=We(()=>Array.from({length:t.totalWeeks},(A,S)=>S+1)),[C,P]=We(null),[w,D]=We(!1);if(C){let A=Hs(C.week,C.day),S=v[A];return<Hc week={C.week}day={C.day}initialName={S?.name||`D${C.day}`}initialActions={S?.actions??[]}exercises={n}locale={r}palette={o}onCancel={()=>P(null)}onSave={async(x,E)=>{k(R=>({...R,[A]:{week:C.week,day:C.day,name:x,actions:E}})),P(null)}}/>}return<Te spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      {}
      <Ue padding={{horizontal:K.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={o.bg}>
        <Ve action={i}buttonStyle="plain">
          <Nt frame={{width:32,height:32,alignment:"leading"}}>
            <Zt systemName="xmark"font={17}fontWeight="semibold"foregroundStyle={o.fg}/>
          </Nt>
        </Ve>
        <Ut/>
        <X font={17}fontWeight="bold"foregroundStyle={o.fg}>
          {g(r,"planEditTitle")}
        </X>
        <Ut/>
        <Ve disabled={w}action={async()=>{if(!w){D(!0);try{await a({...t,name:l,totalWeeks:p,daysPerWeek:h,days:v})}finally{D(!1)}}}}buttonStyle="plain">
          <X font={15}fontWeight="bold"foregroundStyle={w?o.muted:o.accent}>
            {g(r,"commonSave")}
          </X>
        </Ve>
      </Ue>
      {e?<X font={13}foregroundStyle={o.danger}>{e}</X>:null}

      <Ct palette={o}>
        <Te alignment="leading"spacing={14}padding={{horizontal:K.pageInset,top:8,bottom:28}}>
          {}
          <Te alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
            <X font={12}fontWeight="bold"foregroundStyle={o.muted}>
              {g(r,"planName")}
            </X>
            <$n title={g(r,"planName")}prompt={g(r,"planNewName")}value={l}onChanged={u}font={15}foregroundStyle={o.fg}padding={{horizontal:14,vertical:12}}background={De(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}/>
          </Te>

          {}
          <Ue spacing={12}frame={{maxWidth:"infinity"}}>
            <Te alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
              <X font={12}fontWeight="bold"foregroundStyle={o.muted}>
                {g(r,"planCycle")}
              </X>
              <Ue spacing={6}padding={{horizontal:14,vertical:11}}frame={{maxWidth:"infinity"}}background={De(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <$n title={g(r,"planCycle")}prompt="4"value={s}onChanged={A=>{d(A);let S=parseInt(A,10);Number.isFinite(S)&&S>=1&&S<=12&&(m(S),T(x=>{let E=new Set(x);for(let R=1;R<=S;R++)R>p&&E.add(R);return[...E]}))}}keyboardType="numberPad"font={15}fontWeight="bold"monospacedDigit={!0}frame={{width:42}}/>
                <X font={13}foregroundStyle={o.muted}lineLimit={1}>
                  {g(r,"planWeeksSuffix")}
                </X>
                <Ut/>
              </Ue>
            </Te>

            <Te alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
              <X font={12}fontWeight="bold"foregroundStyle={o.muted}>
                {g(r,"planDaysPerWeek")}
              </X>
              <Ue spacing={6}padding={{horizontal:14,vertical:11}}frame={{maxWidth:"infinity"}}background={De(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <$n title={g(r,"planDaysPerWeek")}prompt="4"value={c}onChanged={A=>{f(A);let S=parseInt(A,10);Number.isFinite(S)&&S>=1&&S<=7&&y(S)}}keyboardType="numberPad"font={15}fontWeight="bold"monospacedDigit={!0}frame={{width:42}}/>
                <X font={13}foregroundStyle={o.muted}lineLimit={1}>
                  {g(r,"planDaysSuffix")}
                </X>
                <Ut/>
              </Ue>
            </Te>
          </Ue>

          {}
          <X font={12}fontWeight="heavy"foregroundStyle={o.muted}padding={{top:6}}>
            {g(r,"planArrangement")}
          </X>

          {}
          {Array.from({length:p},(A,S)=>S+1).map(A=>{let S=b.includes(A);return<Te key={A}alignment="leading"spacing={0}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
                <Ue spacing={8}padding={14}frame={{maxWidth:"infinity"}}onTapGesture={()=>T(x=>x.includes(A)?x.filter(E=>E!==A):[...x,A])}>
                  <X font={16}fontWeight="heavy"foregroundStyle={o.fg}>
                    {g(r,"planWeek",{week:A})}
                  </X>
                  <Ut/>
                  <X font={12}fontWeight="bold"foregroundStyle={o.muted}>
                    {`D1–D${h}`}
                  </X>
                  <Zt systemName={S?"chevron.up":"chevron.down"}font={14}fontWeight="semibold"foregroundStyle={o.muted}/>
                </Ue>

                {S?<Te spacing={0}frame={{maxWidth:"infinity"}}>
                    <Ic cornerRadius={0}fill={o.border}frame={{maxWidth:"infinity",height:1}}/>
                    <Lp columns={Wp}spacing={10}padding={12}frame={{maxWidth:"infinity"}}>
                      {Array.from({length:h},(x,E)=>E+1).map(x=>{let E=v[Hs(A,x)],R=E&&E.actions.length>0?E.actions.slice(0,2).map(W=>Hn(W.exerciseName,r)).join("、"):"—";return<Te key={`${A}-${x}`}alignment="leading"spacing={3}padding={12}frame={{maxWidth:"infinity",minHeight:82,alignment:"topLeading"}}background={De(o)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={o.border}/>}onTapGesture={()=>P({week:A,day:x})}>
                            <X font={12}fontWeight="heavy"foregroundStyle={o.accent}>
                              {`D${x}`}
                            </X>
                            <X font={14}fontWeight="bold"lineLimit={2}foregroundStyle={o.fg}>
                              {E?.name||`D${x}`}
                            </X>
                            <X font={12}lineLimit={2}foregroundStyle={o.muted}>
                              {R}
                            </X>
                          </Te>})}
                    </Lp>
                  </Te>:null}
              </Te>})}
        </Te>
      </Ct>
    </Te>}function Hc({saveError:e,week:t,day:n,initialName:r,initialActions:o,exercises:i,locale:a,palette:l,onCancel:u,onSave:s}){let[d,c]=We(r),[f,p]=We(o.map(b=>({...b}))),[m,h]=We(!1),[y,v]=We(!1);if(m)return<Sa title={g(a,"planAddExercise")}exercises={i}locale={a}palette={l}selectedBlocks={gs(f,i)}selectedCount={f.length}onCancel={()=>h(!1)}onToggle={b=>{let T=b.chineseName||b.englishName;p(C=>{let P=gs(C,i).get(b.id);return P!=null?C.filter((w,D)=>D!==P):[...C,{exerciseName:T,exerciseId:b.id,exerciseSyncId:b.syncId,targetSets:3,targetReps:10,targetWeight:null,targetDurationSeconds:null,restSeconds:90,recordMode:"standard",note:""}]})}}/>;function k(b,T){p(C=>C.map((P,w)=>w===b?{...P,...T}:P))}return<Te spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={l.bg}>
      {}
      <Ue padding={{horizontal:K.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={l.bg}>
        <Ve action={u}buttonStyle="plain">
          <Nt frame={{width:32,height:32,alignment:"leading"}}>
            <Zt systemName="xmark"font={17}fontWeight="semibold"foregroundStyle={l.fg}/>
          </Nt>
        </Ve>
        <Ut/>
        <X font={17}fontWeight="bold"foregroundStyle={l.fg}>
          {g(a,"planDayTitle",{week:t,day:n})}
        </X>
        <Ut/>
        <Ve disabled={y}action={async()=>{if(!y){v(!0);try{await s(d.trim()||`D${n}`,f)}finally{v(!1)}}}}buttonStyle="plain">
          <X font={15}fontWeight="bold"foregroundStyle={y?l.muted:l.accent}>
            {g(a,"commonSave")}
          </X>
        </Ve>
      </Ue>
      {e?<X font={13}foregroundStyle={l.danger}>{e}</X>:null}

      <Ct palette={l}>
        <Te alignment="leading"spacing={14}padding={{horizontal:K.pageInset,top:8,bottom:28}}>
          {}
          <Te alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
            <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
              {g(a,"planDayName")}
            </X>
            <$n title={g(a,"planDayName")}prompt={`D${n}`}value={d}onChanged={c}font={15}foregroundStyle={l.fg}padding={{horizontal:14,vertical:12}}background={De(l)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={l.border}/>}/>
          </Te>

          {}
          <Ve action={()=>h(!0)}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
            <Ue spacing={6}frame={{maxWidth:"infinity",height:48}}background={l.controlOverlay}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={l.controlOverlayBorder}/>}>
              <Ut/>
              <Zt systemName="plus"font={16}fontWeight="bold"foregroundStyle={l.accent}/>
              <X font={15}fontWeight="bold"foregroundStyle={l.accent}>
                {g(a,"planAddExercise")}
              </X>
              <Ut/>
            </Ue>
          </Ve>

          {}
          <X font={12}fontWeight="heavy"foregroundStyle={l.muted}>
            {g(a,"planActionList",{count:f.length})}
          </X>

          {f.length===0?<Te spacing={10}padding={18}frame={{maxWidth:"infinity"}}background={l.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={l.border}/>}>
              <Nt frame={{width:42,height:42}}background={Os(l)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <Zt systemName="calendar"font={19}foregroundStyle={l.muted}/>
              </Nt>
              <X font={14}foregroundStyle={l.muted}>
                {g(a,"planNoExerciseHint")}
              </X>
            </Te>:<Te spacing={9}frame={{maxWidth:"infinity"}}>
              {f.map((b,T)=>{let C=Ze(b.recordMode),P=C==="free";return<Te key={`${T}-${b.exerciseName}`}alignment="leading"spacing={10}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(l)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={l.border}/>}>
                    {}
                    <Ue spacing={12}frame={{maxWidth:"infinity"}}>
                      <Nt frame={{width:34,height:34}}background={Nc(l)}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}>
                        <X font={14}fontWeight="heavy"foregroundStyle={l.accent}monospacedDigit={!0}>
                          {String(T+1)}
                        </X>
                      </Nt>
                      <X font={15}fontWeight="bold"lineLimit={2}foregroundStyle={l.fg}frame={{maxWidth:"infinity",alignment:"leading"}}>
                        {Hn(b.exerciseName,a)}
                      </X>
                      <Ve action={()=>p(w=>w.filter((D,A)=>A!==T))}buttonStyle="plain">
                        <X font={14}fontWeight="bold"foregroundStyle={l.danger}>
                          {g(a,"planRemove")}
                        </X>
                      </Ve>
                    </Ue>

                    {}
                    <Te frame={{maxWidth:320}}>
                      <Xr options={[{value:"standard",label:g(a,"planRecordModeStandard")},{value:"free",label:g(a,"planRecordModeFree")}]}selected={C}onSelect={w=>{k(T,{recordMode:w,targetSets:Kt(w,void 0),targetDurationSeconds:w==="free"?b.targetDurationSeconds??0:null})}}/>
                    </Te>

                    {}
                    <Ue spacing={8}padding={{horizontal:10,vertical:8}}frame={{maxWidth:"infinity",alignment:"leading"}}background={l.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Et radius={14}color={l.border}/>}>
                      <Ue spacing={2}>
                        <$n title={g(a,"planSetSuffix")}prompt="3"value={String(b.targetSets)}onChanged={w=>{let D=parseInt(w.trim(),10);Number.isFinite(D)&&k(T,{targetSets:Math.max(1,Math.min(10,D))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:28}}/>
                        <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {g(a,"planSetSuffix")}
                        </X>
                      </Ue>

                      {P?null:<Ue spacing={6}>
                          <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                            ×
                          </X>
                          <Ue spacing={2}>
                            <$n title={g(a,"planRepSuffix")}prompt="10"value={b.targetReps!=null?String(b.targetReps):""}onChanged={w=>{let D=parseInt(w.trim(),10);k(T,{targetReps:Number.isFinite(D)?Math.max(1,Math.min(50,D)):null})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:32}}/>
                            <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                              {g(a,"planRepSuffix")}
                            </X>
                          </Ue>
                        </Ue>}

                      <Ue spacing={2}>
                        <$n title={g(a,"planWeight")}prompt={g(a,"planWeight")}value={zp(b.targetWeight)}onChanged={w=>{let D=w.trim();if(!D){k(T,{targetWeight:null});return}let A=parseFloat(D);Number.isFinite(A)&&k(T,{targetWeight:Math.max(0,Math.min(9999,A))})}}keyboardType="decimalPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:42}}/>
                        <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {g(a,"workoutUnitKg")}
                        </X>
                      </Ue>

                      {P?<Ue spacing={2}>
                          <$n title={g(a,"planDuration")}prompt="0"value={b.targetDurationSeconds!=null?String(b.targetDurationSeconds):""}onChanged={w=>{let D=w.trim();if(!D){k(T,{targetDurationSeconds:null});return}let A=parseInt(D,10);Number.isFinite(A)&&k(T,{targetDurationSeconds:Math.max(0,Math.min(86400,A))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:44}}/>
                          <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                            {g(a,"workoutUnitSeconds")}
                          </X>
                        </Ue>:null}

                      <Ue spacing={2}>
                        <$n title={g(a,"planRest")}prompt={g(a,"planRest")}value={b.restSeconds!=null?String(b.restSeconds):""}onChanged={w=>{let D=w.trim();if(!D){k(T,{restSeconds:null});return}let A=parseInt(D,10);Number.isFinite(A)&&k(T,{restSeconds:Math.max(0,Math.min(3600,A))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38}}/>
                        <X font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {g(a,"workoutUnitSeconds")}
                        </X>
                      </Ue>

                      <Ut/>
                    </Ue>

                    {}
                    <$n title={g(a,"workoutNote")}prompt={g(a,"planNoteHint")}value={b.note??""}onChanged={w=>k(T,{note:w})}font={14}foregroundStyle={l.fg}padding={{horizontal:12,vertical:10}}background={l.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Et radius={14}color={l.border}/>}/>
                  </Te>})}
            </Te>}
        </Te>
      </Ct>
    </Te>}import{Button as Tn,FlowLayout as Zp,HStack as Ye,Image as Vt,ProgressView as _p,Rectangle as Sn,RoundedRectangle as Fa,Spacer as Bt,Text as $,TextField as $p,Toggle as Ah,VStack as Ee,ZStack as Fi,useEffect as Xs,useRef as zi,useState as tt}from"scripting";var F={themeMode:"yours.themeMode",locale:"yours.locale",reduceMotion:"yours.reduceMotion",volumeRange:"profile.volumeRange",homeShowCalendar:"home.showCalendar",homeCalendarExpanded:"home.calendarExpanded",lastBackupAt:"backup.lastBackupAt",lastBackupDateKey:"backup.lastBackupDateKey",lastICloudExportedAt:"backup.lastICloudExportedAt",dailyBackupEnabled:"backup.dailyEnabled",vaultBookmarkId:"vault.bookmarkId",vaultDisplayName:"vault.displayName",lastVaultExportedAt:"vault.lastExportedAt",skillsLinkCopied:"skills.linkCopied",deviceId:"sync.deviceId",serverUrl:"sync.serverUrl",serverEnabled:"sync.enabled",serverLastCursor:"sync.lastCursor",serverLastSyncAt:"sync.lastSyncAt",serverLastBackupAt:"sync.lastBackupAt",keychainToken:"yours.serverSync.token"};function Ws(e){let t=e.toLowerCase();return t.includes("token")||t.includes("secret")||t.includes("password")||t.includes("authorization")||t.includes("keychain")||t.includes("bearer")?!1:e.startsWith("yours.")||e.startsWith("profile.")||e.startsWith("home.")||e.startsWith("backup.")}function Oo(e){let t=e.get(F.deviceId);if(t&&t.trim())return t.trim();let n=`scripting-${Wt()}`;return e.set(F.deviceId,n),n}function Oc(e){let t={},n=e.keys?.()??[];for(let r of n)if(Ws(r)){let o=e.get(r);o!==void 0&&(t[r]=o)}return{schemaVersion:1,themeMode:e.get(F.themeMode)??"system",locale:e.get(F.locale)??"system",reduceMotionOverride:!!(e.get(F.reduceMotion)??!1),volumeRange:e.get(F.volumeRange)??"week",homeCalendar:{showCalendar:e.get(F.homeShowCalendar)??!0,expanded:e.get(F.homeCalendarExpanded)??!1},lastBackupAt:e.get(F.lastBackupAt)??null,lastBackupDateKey:e.get(F.lastBackupDateKey)??null,vaultBookmarkId:e.get(F.vaultBookmarkId)??null,deviceId:Oo(e),extra:t}}function Wc(e,t,n=2){return{schemaVersion:2,protocolVersion:n,mode:"local",serverBackupEnabled:!1,incrementalSyncEnabled:!1,identityMode:"syncId",serverEventCursor:Number(e.get(F.serverLastCursor)??0),createdAt:t,secretsIncluded:!1}}function Fc(e,t,n){return e.get(F.dailyBackupEnabled)??!0?e.get(F.lastBackupDateKey)!==t?!0:n:!1}import{HStack as Xp,Text as Uc,VStack as Qc,useEffect as Jp,useRef as jp,useState as Gp}from"scripting";function Vp(e){if(!Number.isFinite(e))return"0";let t=Math.round(e),n=Math.abs(t).toString(),r=t<0?"-":"";for(let o=0;o<n.length;o++)o>0&&(n.length-o)%3===0&&(r+=","),r+=n[o];return r}function Kp({digit:e,place:t,digitWidth:n,lineHeight:r,fontSize:o,letterSpacing:i,color:a,reduceMotion:l}){let[u,s]=Gp(()=>l?e:0),d=jp(null);return Jp(()=>{if(d.current&&(clearTimeout(d.current),d.current=null),l){s(e);return}let c=t*30;if(c===0){s(e);return}return d.current=setTimeout(()=>{s(e)},c),()=>{d.current&&(clearTimeout(d.current),d.current=null)}},[e,t,l]),<Qc alignment="center"spacing={0}frame={{width:n,height:r,alignment:"top"}}clipped={!0}>
      <Qc alignment="center"spacing={0}offset={{x:0,y:-u*r}}animation={l?void 0:{animation:Animation.spring({duration:.72,bounce:.22}),value:u}}>
        {[0,1,2,3,4,5,6,7,8,9].map(c=><Uc key={c}font={o}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}kerning={i}foregroundStyle={a}lineLimit={1}frame={{width:n,height:r}}>
            {String(c)}
          </Uc>)}
      </Qc>
    </Qc>}function Na({value:e,fontSize:t,lineHeight:n,letterSpacing:r=0,color:o,reduceMotion:i=!1}){let a=Vp(e),l=Array.from(a),u=n??Math.ceil(t*1.05),s=Math.ceil(t*.56);return<Xp spacing={0}alignment="center"accessibilityLabel={a}>
      {l.map((d,c)=>{let f=l.length-1-c;return d>="0"&&d<="9"?<Kp key={`d${f}`}digit={Number(d)}place={f}digitWidth={s}lineHeight={u}fontSize={t}letterSpacing={r}color={o}reduceMotion={i}/>:<Uc key={`s${f}`}font={t}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}kerning={r}foregroundStyle={o}lineLimit={1}frame={{height:u}}>
            {d}
          </Uc>})}
    </Xp>}var Ma="1.0.2",Fs="https://yours-app.uk",Yc="https://yours-app.uk/privacy-policy.html",zs="https://github.com/Maqiaogongmin/yours-app",Oi="yours-scripting",La=`https://github.com/Maqiaogongmin/Scripting/tree/main/skills/${Oi}`,qp=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function _t(e){return String(e).padStart(2,"0")}function Ha(e){if(e==null||e==="")return null;let t=new Date(e);return Number.isNaN(t.getTime())?null:t}function Xc(e,t,n){if(!e||t<=0)return null;let r=e.trim().split("-");if(r.length!==3)return null;let o=Number(r[0]),i=Number(r[1]),a=Number(r[2]);return!Number.isFinite(o)||!Number.isFinite(i)||!Number.isFinite(a)||i<1||i>12||a<1||a>31?null:n==="zh"||n==="ja"?g(n,"profileSinceDate",{date:`${o}.${_t(i)}.${_t(a)}`}):g(n,"profileSinceDate",{date:`${qp[i-1]} ${a}, ${o}`})}function Vr(e){let t=Ha(e);return t?`${_t(t.getMonth()+1)}-${_t(t.getDate())} ${_t(t.getHours())}:${_t(t.getMinutes())}`:""}function Jc(e){let t=Ha(e);return t?`${_t(t.getHours())}:${_t(t.getMinutes())}`:""}function jc(e){let t=Ha(e);return t?`${_t(t.getMonth()+1)}-${_t(t.getDate())}`:""}function Gc(e,t,n){let r=Ha(e);if(!r)return null;let i=r.getFullYear()===t.getFullYear()&&r.getMonth()===t.getMonth()&&r.getDate()===t.getDate()?`${_t(r.getHours())}:${_t(r.getMinutes())}`:`${_t(r.getMonth()+1)}-${_t(r.getDate())}`;return g(n,"profileBackedUpAt",{time:i})}function Vc(e,t){let n=e.trim().replace(/[。.]+$/,""),r=g(t,"skillsPromptPrefix"),o=g(t,"skillsPromptMiddle"),i=g(t,"skillsPromptEnd"),a=`${r}$${Oi}${o}`;return n?`${a}${n}${i}`:a.trimEnd()}function Qs(e){let t=e.trim().match(/^https?:\/\/([^/?#]+)/i);return t&&t[1]?t[1]:null}function Wa(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Sh(e){return e.brightness==="light"?"rgba(31, 26, 23, 0.06)":"rgba(242, 240, 237, 0.06)"}function za(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Qa({radius:e,color:t,lineWidth:n=1}){return<Fa cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:t,strokeStyle:{lineWidth:n}}}allowsHitTesting={!1}/>}function Mr({padding:e=18,palette:t,children:n}){let r=Array.isArray(n)?n.filter(o=>o!=null&&typeof o!="boolean"):n!=null&&typeof n!="boolean"?n:void 0;return<Ee alignment="leading"spacing={0}padding={e}frame={{maxWidth:"infinity",alignment:"leading"}}background={De(t)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Qa radius={24}color={t.border}/>}>
      {r}
    </Ee>}function Kr({icon:e,title:t,trailingValue:n,trailingNumeric:r=!1,trailing:o,showChevron:i=!0,palette:a,onTap:l}){let u=<Ye spacing={0}padding={{horizontal:16,vertical:8}}frame={{maxWidth:"infinity",minHeight:62}}background="rgba(0, 0, 0, 0.001)">
      <Fi frame={{width:36,height:36}}background={Wa(a)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
        <Vt systemName={e}font={18}foregroundStyle={a.accent}/>
      </Fi>
      <Ee frame={{width:14}}/>
      <$ font={16}fontWeight="bold"foregroundStyle={a.fg}lineLimit={1}>
        {t}
      </$>
      <Bt/>
      {n&&n.trim().length>0?<$ font={r?15:14}fontWeight={r?"bold":"regular"}fontWidth={r?"condensed":void 0}monospacedDigit={r}foregroundStyle={a.muted}lineLimit={1}padding={{trailing:o||i?8:0}}>
          {n}
        </$>:null}
      {o||(i?<Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={a.subtle}/>:null)}
    </Ye>;return l?<Tn action={l}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      {u}
    </Tn>:u}function Wi({icon:e,label:t,primary:n=!1,muted:r=!1,running:o=!1,dimmed:i=!1,expand:a=!0,palette:l,onTap:u}){let s=n?"#FFFFFF":r?l.subtle:l.accent,d=n?l.accent:l.elevated;return<Tn action={()=>{!i&&!o&&u()}}buttonStyle="plain"disabled={i||o}frame={a?{maxWidth:"infinity"}:void 0}opacity={i?.42:1}>
      <Ye spacing={8}padding={{horizontal:14}}frame={a?{maxWidth:"infinity",height:48}:{height:48}}background={d}clipShape={{type:"rect",cornerRadius:15,style:"continuous"}}overlay={n?void 0:<Qa radius={15}color={l.border}/>}>
        {a?<Bt/>:null}
        {o?<_p tint={s}frame={{width:17,height:17}}/>:<Vt systemName={e}font={16}fontWeight="semibold"foregroundStyle={s}/>}
        <$ font={14}fontWeight="heavy"foregroundStyle={s}lineLimit={1}>
          {t}
        </$>
        {a?<Bt/>:null}
      </Ye>
    </Tn>}function Us({outcome:e,palette:t,topSpacing:n=12}){let[r,o]=tt(!1),[i,a]=tt(!1),l=zi(null);if(Xs(()=>{if(l.current&&(clearTimeout(l.current),l.current=null),!e||!e.message.trim()){o(!1),a(!1);return}return o(!0),a(!1),e.tone!=="danger"&&(l.current=setTimeout(()=>{o(!1)},3400)),()=>{l.current&&(clearTimeout(l.current),l.current=null)}},[e?.id,e?.message,e?.tone]),!r||!e)return null;let u=e.tone==="danger"?t.danger:e.tone==="muted"?t.muted:t.success;return<Tn action={()=>a(s=>!s)}buttonStyle="plain"frame={{maxWidth:"infinity",alignment:"leading"}}>
      <$ font={13}fontWeight="bold"foregroundStyle={u}lineLimit={i?void 0:2}padding={{top:n}}>
        {e.message}
      </$>
    </Tn>}function Ys({title:e,palette:t,onBack:n}){return<Ye padding={{horizontal:10,top:8,bottom:6}}frame={{maxWidth:"infinity"}}background={t.bg}>
      <Tn action={n}buttonStyle="plain">
        <Vt systemName="chevron.left"font={20}fontWeight="semibold"foregroundStyle={t.fg}frame={{width:40,height:40}}/>
      </Tn>
      <Bt/>
      <$ font={18}fontWeight="heavy"foregroundStyle={t.fg}lineLimit={1}>
        {e}
      </$>
      <Bt/>
      <Ee frame={{width:40,height:40}}/>
    </Ye>}function Th({dataActions:e,locale:t,palette:n,reduceMotion:r,onOpenSheet:o,onBack:i}){let[a,l]=tt(null),[u,s]=tt(null),[d,c]=tt(null),[f,p]=tt(null),[m,h]=tt(0),y=zi(0),v=zi([]);Xs(()=>()=>{for(let E of v.current)clearTimeout(E)},[]);function k(E,R="success"){return y.current+=1,{id:y.current,message:E,tone:R}}function b(E){if(!r){for(let W of v.current)clearTimeout(W);let R=[-6,6,-4,4,0];v.current=R.map((W,M)=>setTimeout(()=>h(W),M*55))}s(k(E,"muted"))}async function T(E,R,W){if(a==null){l(E);try{let M=await R();W(k(M.message,M.tone))}catch(M){W(k(M instanceof Error?M.message:String(M),"danger"))}finally{l(null)}}}let C=a!=null,P=e.iCloudStatus.available,w=P?e.lastICloudExportedAt?g(t,"dataICloudAt",{time:Jc(e.lastICloudExportedAt)}):g(t,"dataSaveToICloud"):e.iCloudStatus.state==="signedOut"?g(t,"dataICloudSignedOut"):g(t,"dataICloudUnavailable"),D=e.serverUrl.trim().length>0,A=za(n),S=e.lastBackupAt?Vr(e.lastBackupAt):"",x=e.lastVaultExportedAt?g(t,"dataVaultExportedAt",{time:Vr(e.lastVaultExportedAt)}):g(t,"dataVaultNotExported");return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={n.bg}>
      <Ys title={g(t,"dataManagement")}palette={n}onBack={i}/>
      <Ct palette={n}>
        <Ee alignment="leading"spacing={14}padding={{leading:K.pageInset,trailing:K.pageInset,top:8,bottom:28}}>
          {}
          <Mr padding={16}palette={n}>
            <Ye spacing={14}frame={{maxWidth:"infinity"}}>
              <Fi frame={{width:52,height:52}}background={Wa(n)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}>
                <Vt systemName="archivebox"font={24}foregroundStyle={n.accent}/>
              </Fi>
              <Ee alignment="leading"spacing={3}>
                <$ font={12}fontWeight="heavy"foregroundStyle={n.muted}>
                  {g(t,"dataLastBackupLabel")}
                </$>
                {S?<$ font={30}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}foregroundStyle={n.fg}lineLimit={1}>
                    {S}
                  </$>:<$ font={20}fontWeight="heavy"foregroundStyle={n.muted}lineLimit={1}>
                    {g(t,"dataNoBackupYet")}
                  </$>}
              </Ee>
              <Bt/>
            </Ye>

            <Ee frame={{height:16}}/>
            <Ee spacing={10}frame={{maxWidth:"infinity"}}>
              <Wi icon="square.and.arrow.up"label={g(t,"dataBackupAndShare")}running={a==="backup"}dimmed={C&&a!=="backup"}palette={n}onTap={()=>{T("backup",e.onBackupAndShare,s)}}/>
              <Ee frame={{maxWidth:"infinity"}}offset={{x:m,y:0}}animation={{animation:Animation.easeOut(.1),value:m}}>
                <Wi icon="icloud.and.arrow.up"label={w}muted={!P}running={a==="icloud"}dimmed={C&&a!=="icloud"}palette={n}onTap={()=>{P?T("icloud",e.onExportBackupToICloud,s):b(w)}}/>
              </Ee>
            </Ee>

            <$ font={12}foregroundStyle={n.subtle}padding={{top:10}}>
              {g(t,"dataBackupPlaintextNote")}
            </$>

            <Us outcome={u}palette={n}/>

            <Ee frame={{height:14}}/>
            <Sn fill={A}frame={{maxWidth:"infinity",height:1}}/>
            <Tn action={()=>{C||o("restore")}}buttonStyle="plain"disabled={C}frame={{maxWidth:"infinity"}}opacity={C?.42:1}>
              <Ye spacing={10}padding={{top:14,bottom:2}}frame={{maxWidth:"infinity"}}background="rgba(0, 0, 0, 0.001)">
                <Vt systemName="clock.arrow.circlepath"font={17}foregroundStyle={n.danger}/>
                <$ font={15}fontWeight="bold"foregroundStyle={n.fg}>
                  {g(t,"dataRestoreFromBackup")}
                </$>
                <Bt/>
                <Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={n.subtle}/>
              </Ye>
            </Tn>
          </Mr>

          {}
          <Mr padding={16}palette={n}>
            <Ye spacing={12}frame={{maxWidth:"infinity"}}>
              <Fi frame={{width:36,height:36}}background={Wa(n)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                <Vt systemName="folder"font={17}foregroundStyle={n.accent}/>
              </Fi>
              <$ font={16}fontWeight="heavy"foregroundStyle={n.fg}lineLimit={1}>
                {g(t,"yoursVaultName")}
              </$>
              <Bt/>
              <$ font={13}foregroundStyle={n.muted}lineLimit={1}>
                {x}
              </$>
            </Ye>
            <Ee frame={{height:14}}/>
            <Ye spacing={10}frame={{maxWidth:"infinity"}}>
              <Wi icon="arrow.up.to.line"label={g(t,"dataVaultExportBtn")}running={a==="vaultExport"}dimmed={C&&a!=="vaultExport"}palette={n}onTap={()=>{T("vaultExport",e.onExportVault,c)}}/>
              <Wi icon="tray.and.arrow.down"label={g(t,"dataVaultImportBtn")}running={a==="vaultImport"}dimmed={C&&a!=="vaultImport"}palette={n}onTap={()=>{T("vaultImport",e.onImportVaultInbox,c)}}/>
            </Ye>
            <Us outcome={d}palette={n}/>
          </Mr>

          {}
          {D?<Mr padding={16}palette={n}>
              <Ye spacing={12}frame={{maxWidth:"infinity"}}>
                <Fi frame={{width:36,height:36}}background={Wa(n)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                  <Vt systemName="checkmark.icloud"font={17}foregroundStyle={n.accent}/>
                </Fi>
                <$ font={16}fontWeight="heavy"foregroundStyle={n.fg}>
                  {g(t,"serverSync")}
                </$>
                <Bt/>
                <Tn action={()=>{C||o("serverSettings")}}buttonStyle="plain"disabled={C}accessibilityLabel={g(t,"dataServerSettingsTooltip")}>
                  <Vt systemName="slider.horizontal.3"font={17}foregroundStyle={n.muted}frame={{width:32,height:32}}/>
                </Tn>
              </Ye>

              <Ee frame={{height:14}}/>
              <Ye spacing={12}frame={{maxWidth:"infinity"}}>
                <Ee alignment="leading"spacing={5}>
                  <Na value={e.pendingSyncCount}fontSize={30}lineHeight={30}color={n.fg}reduceMotion={r}/>
                  <$ font={12}fontWeight="heavy"foregroundStyle={n.muted}>
                    {e.pendingSyncCount>0?g(t,"dataServerPendingCount"):g(t,"dataServerAllSynced")}
                  </$>
                </Ee>
                <Bt/>
                <Wi icon="arrow.triangle.2.circlepath"label={g(t,"dataServerSyncNow")}primary={!0}expand={!1}running={a==="serverSync"}dimmed={C&&a!=="serverSync"}palette={n}onTap={()=>{T("serverSync",e.onSyncServer,p)}}/>
              </Ye>

              <$ font={13}foregroundStyle={e.serverStatusError?n.danger:n.muted}padding={{top:12}}>
                {e.serverStatusError??(e.serverLatestBackupAt?g(t,"dataServerLatestSnapshot",{time:Vr(e.serverLatestBackupAt)}):g(t,"dataServerNoSnapshot"))}
              </$>
              <Us outcome={f}palette={n}/>
            </Mr>:<Tn action={()=>{C||o("serverSettings")}}buttonStyle="plain"disabled={C}frame={{maxWidth:"infinity"}}>
              <Ye spacing={12}padding={16}frame={{maxWidth:"infinity"}}background={De(n)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Qa radius={24}color={n.border}/>}>
                <Fi frame={{width:36,height:36}}background={Sh(n)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                  <Vt systemName="icloud.slash"font={17}foregroundStyle={n.subtle}/>
                </Fi>
                <$ font={16}fontWeight="heavy"foregroundStyle={n.fg}>
                  {g(t,"serverSync")}
                </$>
                <Bt/>
                <$ font={13}foregroundStyle={n.muted}>
                  {g(t,"dataServerUnconfigured")}
                </$>
                <Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={n.subtle}/>
              </Ye>
            </Tn>}
        </Ee>
      </Ct>
    </Ee>}function Kc({number:e,title:t,palette:n}){return<Ee alignment="leading"spacing={0}padding={{top:20,bottom:6}}>
      <Sn fill={n.border}frame={{maxWidth:"infinity",height:1}}/>
      <Ye spacing={0}padding={{top:16,bottom:6}}>
        <$ font={13}fontDesign="monospaced"fontWeight="bold"kerning={1.2}foregroundStyle={n.accent}frame={{width:42,alignment:"leading"}}>{e}</$>
        <$ font={18}fontWeight="heavy"kerning={.54}foregroundStyle={n.fg}>{t}</$>
      </Ye>
    </Ee>}function Oa({index:e,title:t,descText:n,descNode:r,statusText:o,statusError:i=!1,actionLabel:a,done:l,isNext:u,busy:s=!1,palette:d,onAction:c,extra:f}){let p=u?d.accent:d.fg;return<Ye alignment="top"spacing={0}padding={{vertical:8}}>
      <$ font={12}fontDesign="monospaced"foregroundStyle={d.muted}frame={{width:42,height:44,alignment:"leading"}}>{e}</$>
      <Ee alignment="leading"spacing={5}frame={{maxWidth:"infinity",alignment:"leading"}}>
        <Ye spacing={6}>
          <$ font={16}fontWeight="heavy"foregroundStyle={d.fg}>{t}</$>
          {l?<Vt systemName="checkmark"font={12}foregroundStyle={d.accent}/>:null}
          <Bt minLength={0}/>
          <Tn action={c}buttonStyle="plain"disabled={s}opacity={s?.45:1}>
            <Ye frame={{minHeight:44}}contentShape={{type:"rect",cornerRadius:0}}>
              <$ font={13}fontDesign="monospaced"fontWeight="bold"foregroundStyle={p}lineLimit={1}fixedSize={!0}padding={{horizontal:14}}frame={{height:32}}overlay={<Fa cornerRadius={16}fill="clear"allowsHitTesting={!1}stroke={{shapeStyle:u?p:d.border,strokeStyle:{lineWidth:1}}}/>}>
                {a}
              </$>
            </Ye>
          </Tn>
        </Ye>
        {r??(n?<$ font={14}foregroundStyle={d.muted}>{n}</$>:null)}
        {f}
        {o?<$ font={13}foregroundStyle={i?d.danger:d.muted}>{o}</$>:null}
      </Ee>
    </Ye>}function Eh({dataActions:e,locale:t,palette:n,onBack:r}){let[o,i]=tt(()=>{try{return Storage.get(F.skillsLinkCopied)===La}catch{return!1}}),[a,l]=tt(!1),[u,s]=tt(!1),[d,c]=tt(!1),[f,p]=tt(!1),[m,h]=tt(!1),[y,v]=tt(!1),[k,b]=tt(!1),[T,C]=tt(null),[P,w]=tt(!1),[D,A]=tt(0),[S,x]=tt(()=>g(t,"skillsPresetCycleText")),E=zi(null),R=zi(null);Xs(()=>()=>{E.current&&clearTimeout(E.current),R.current&&clearTimeout(R.current)},[]);let W=o,M=a||!!e.lastVaultExportedAt,Y=u,U=d,I=[W,M,Y,U].indexOf(!1),J=a?g(t,"skillsStep2Status",{when:g(t,"skillsJustNow")}):e.lastVaultExportedAt?g(t,"skillsStep2Status",{when:jc(e.lastVaultExportedAt)}):null,V=za(n),Se=[{label:g(t,"skillsPresetCycle"),text:g(t,"skillsPresetCycleText")},{label:g(t,"skillsPresetLib"),text:g(t,"skillsPresetLibText")},{label:g(t,"skillsPresetBench"),text:g(t,"skillsPresetBenchText")}];async function H(){await Pasteboard.setString(La);try{Storage.set(F.skillsLinkCopied,La)}catch{}i(!0),v(!0),E.current&&clearTimeout(E.current),E.current=setTimeout(()=>v(!1),1500)}async function _(){if(!f){p(!0);try{(await e.onExportVault()).tone==="success"&&l(!0)}finally{p(!1)}}}async function j(){let q=Vc(S,t);await Pasteboard.setString(q),s(!0),b(!0),R.current&&clearTimeout(R.current),R.current=setTimeout(()=>b(!1),1500)}async function Le(){if(!m){h(!0);try{let q=await e.onImportVaultInbox();C(q.message),w(q.tone==="danger"),q.tone==="success"&&c(!0)}catch(q){C(q instanceof Error?q.message:String(q)),w(!0)}finally{h(!1)}}}return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={n.bg}>
      <Ye spacing={4}padding={{leading:6,trailing:18}}frame={{maxWidth:"infinity",height:50}}background={n.bg}>
        <Tn action={r}buttonStyle="plain">
          <Vt systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={n.fg}frame={{width:34,height:34}}/>
        </Tn>
        <$ font={11}fontWeight="bold"fontDesign="monospaced"kerning={2}foregroundStyle={n.fg}>
          YOURS / APPENDIX
        </$>
        <Bt/>
        <$ font={11}fontDesign="monospaced"kerning={1.6}foregroundStyle={n.muted}>SKILLS</$>
      </Ye>
      <Sn fill={n.border}frame={{maxWidth:"infinity",height:1}}/>

      <Ct palette={n}>
        <Ee alignment="leading"spacing={0}padding={{leading:K.pageInset,trailing:K.pageInset,top:26,bottom:36}}>
          <$ font={34}fontWeight="heavy"kerning={-.68}foregroundStyle={n.fg}>
            {g(t,"skillsTitle")}
          </$>
          <Sn fill={n.accent}frame={{width:26,height:2}}padding={{top:12}}/>
          <Kc number="01"title="WHAT IT DOES"palette={n}/>
          {["skillsCap1Title","skillsCap2Title","skillsCap3Title","skillsCap4Title","skillsCap5Title"].map((q,St)=><Ye key={q}spacing={0}padding={{vertical:7}}>
              <$ font={12}fontDesign="monospaced"foregroundStyle={n.muted}frame={{width:42,alignment:"leading"}}>{`1.${St+1}`}</$>
              <$ font={16}fontWeight="semibold"foregroundStyle={n.fg}>{g(t,q)}</$>
            </Ye>)}
          <Kc number="02"title="HOW TO USE"palette={n}/>
          <Ee alignment="leading"spacing={0}>
            <Oa index="2.1"title={g(t,"skillsStep1Title")}descNode={<$ font={13.5}foregroundStyle={n.muted}styledText={{content:[g(t,"skillsStep1DescPrefix"),{content:Oi,fontDesign:"monospaced",fontWeight:"semibold",foregroundColor:n.fg},g(t,"skillsStep1DescSuffix")]}}/>}actionLabel={y?g(t,"serverCopied"):g(t,"skillsStep1Action")}done={W}isNext={I===0}palette={n}onAction={()=>{H()}}/>
            <Sn fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Oa index="2.2"title={g(t,"skillsStep2Title")}statusText={J}actionLabel={g(t,"skillsStep2Action")}done={M}isNext={I===1}busy={f}palette={n}onAction={()=>{_()}}/>
            <Sn fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Oa index="2.3"title={g(t,"skillsStep3Title")}actionLabel={k?g(t,"serverCopied"):g(t,"skillsStep3Action")}done={Y}isNext={I===2}palette={n}onAction={()=>{j()}}extra={<Ee alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                  <Ye alignment="top"spacing={12}>
                    <Sn fill={n.fg}frame={{width:2,minHeight:54,maxHeight:"infinity"}}/>
                    <Ee alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
                      <$ font={14}foregroundStyle={n.fg}styledText={{content:[g(t,"skillsPromptPrefix"),{content:`$${Oi}`,fontDesign:"monospaced",fontWeight:"semibold",foregroundColor:n.fg},g(t,"skillsPromptMiddle")]}}/>
                      <$p title={g(t,"skillsStep3Title")}value={S}onChanged={q=>{x(q),s(!1),A(null)}}axis="vertical"lineLimit={{min:1,max:4}}font={14}foregroundStyle={n.fg}tint={n.fg}/>
                    </Ee>
                  </Ye>

                  <Zp spacing={12}padding={{top:8}}>
                    {Se.map((q,St)=>{let Nn=D===St;return<Tn key={q.label}action={()=>{s(!1),A(St),x(q.text)}}buttonStyle="plain">
                          <Ee spacing={3}>
                            <$ font={14}fontWeight={Nn?"bold":"medium"}foregroundStyle={Nn?n.accent:n.muted}padding={{vertical:8}}>
                              {q.label}
                            </$>
                          </Ee>
                        </Tn>})}
                  </Zp>
                </Ee>}/>
            <Sn fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Oa index="2.4"title={g(t,"skillsStep4Title")}descText={g(t,"skillsStep4Desc")}statusText={T}statusError={P}actionLabel={g(t,"skillsStep4Action")}done={U}isNext={I===3}busy={m}palette={n}onAction={()=>{Le()}}/>
          </Ee>
        </Ee>
      </Ct>
    </Ee>}function Ch({mode:e,locale:t,palette:n,onChanged:r}){let o=[{value:"light",label:g(t,"themeLight")},{value:"dark",label:g(t,"themeDark")},{value:"system",label:g(t,"settingsAppearanceSystem")}];return<Ye spacing={0}padding={3}frame={{width:162,height:34}}background={n.bg}clipShape={{type:"capsule",style:"continuous"}}overlay={<Fa cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:n.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
      {o.map(i=>{let a=i.value===e;return<Tn key={i.value}action={()=>{HapticFeedback.selection(),r(i.value)}}buttonStyle="plain"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
            <Ye frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={a?n.elevated:"clear"}clipShape={{type:"capsule",style:"continuous"}}overlay={a?<Fa cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:n.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>:void 0}>
              <Bt/>
              <$ font={12.5}fontWeight={a?"heavy":"semibold"}foregroundStyle={a?n.fg:n.muted}lineLimit={1}>
                {i.label}
              </$>
              <Bt/>
            </Ye>
          </Tn>})}
    </Ye>}function Zc({onExit:e,alerts:t,alertFailed:n,onAlerts:r,summary:o,volumeRange:i,onChangeVolumeRange:a,themeMode:l,onChangeThemeMode:u,localeSetting:s,locale:d,onChangeLocale:c,reduceMotion:f,dataActions:p,palette:m,onOpenSheet:h}){let[y,v]=tt("main"),k=d??ta(s);if(y==="data")return<Th dataActions={p}locale={k}palette={m}reduceMotion={f}onOpenSheet={h}onBack={()=>v("main")}/>;if(y==="skills")return<Eh dataActions={p}locale={k}palette={m}onBack={()=>v("main")}/>;if(y==="language"){let P=[{value:"system",label:g(k,"languageSystem")},{value:"zh",label:"简体中文"},{value:"en",label:"English"},{value:"ja",label:"日本語"}];return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={m.bg}>
        <Ys title={g(k,"language")}palette={m}onBack={()=>v("settings")}/>
        <Ct palette={m}>
          <Ee alignment="leading"spacing={0}padding={{leading:K.pageInset,trailing:K.pageInset,top:8,bottom:28}}>
            <Mr padding={0}palette={m}>
              {P.map((w,D)=>{let A=s===w.value;return<Ee key={w.value}spacing={0}frame={{maxWidth:"infinity"}}>
                    <Tn action={()=>{HapticFeedback.selection(),c(w.value)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                      <Ye spacing={12}padding={{horizontal:16,vertical:14}}frame={{maxWidth:"infinity",minHeight:54}}background="rgba(0, 0, 0, 0.001)">
                        <$ font={15}foregroundStyle={m.fg}>
                          {w.label}
                        </$>
                        <Bt/>
                        <Vt systemName={A?"largecircle.fill.circle":"circle"}font={19}foregroundStyle={A?m.accent:m.subtle}/>
                      </Ye>
                    </Tn>
                    {D<P.length-1?<Ye padding={{horizontal:16}}frame={{maxWidth:"infinity"}}>
                        <Sn fill={m.border}frame={{maxWidth:"infinity",height:1}}/>
                      </Ye>:null}
                  </Ee>})}
            </Mr>
          </Ee>
        </Ct>
      </Ee>}if(y==="settings"){let P=s==="system"?g(k,"languageSystem"):s==="zh"?"简体中文":s==="en"?"English":"日本語",w=za(m);return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={m.bg}>
        <Ys title={g(k,"settingsTitle")}palette={m}onBack={()=>v("main")}/>
        <Ct palette={m}>
          <Ee alignment="leading"spacing={0}padding={{leading:K.pageInset,trailing:K.pageInset,top:8,bottom:28}}>
            <Mr padding={0}palette={m}>
              <Kr icon="moon"title={g(k,"appearanceTitle")}showChevron={!1}trailing={<Ch mode={l}locale={k}palette={m}onChanged={u}/>}palette={m}/>
              <Sn fill={w}frame={{maxWidth:"infinity",height:1}}/>
              <Kr icon="globe"title={g(k,"language")}trailingValue={P}palette={m}onTap={()=>v("language")}/>
              <Sn fill={w}frame={{maxWidth:"infinity",height:1}}/>
              <Kr icon="bell"title={Z(k,"休息结束提醒","Rest reminders","休憩終了の通知")}showChevron={!1}trailing={<Ah title=""accessibilityLabel={Z(k,"休息结束提醒","Rest reminders","休憩終了の通知")}value={t}onChanged={r}/>}palette={m}/>
            </Mr>
            {t?<$ font={13}foregroundStyle={n?m.danger:m.muted}padding={{top:10,horizontal:12}}>
                {n?Z(k,"提醒预约失败，请检查 Scripting 的通知权限。","Reminder unavailable. Check Scripting’s notification permissions.","通知を予約できません。Scriptingの通知設定をご確認ください。"):Z(k,"通知会显示下一组动作和组号。轻点通知继续训练。","Notifications show the next exercise and set. Tap to resume.","次の種目とセット数を通知します。タップして再開できます。")}
              </$>:null}
          </Ee>
        </Ct>
      </Ee>}let b=Xc(o.firstWorkoutDayKey,o.totalWorkoutDays,k),T=Gc(p.lastBackupAt,new Date,k),C=za(m);return<Ct palette={m}>
      <Ee alignment="leading"spacing={0}padding={{leading:K.pageInset,trailing:K.pageInset,top:12,bottom:28}}>
        {}
        <Ye padding={{bottom:14}}>
          <$ font={28}fontWeight="bold"foregroundStyle={m.fg}>
            {g(k,"profileTitle")}
          </$>
          <Bt/>
        </Ye>

        {}
        <Mr padding={18}palette={m}>
          <Ye alignment="bottom"spacing={12}frame={{maxWidth:"infinity"}}>
            <$ font={14}fontWeight="bold"foregroundStyle={m.muted}padding={{bottom:4}}>
              {g(k,"profileCompanionPrefix")}
            </$>
            <Bt/>
            <Ye alignment="bottom"spacing={4}>
              <Na value={o.totalWorkoutDays}fontSize={34}lineHeight={34}color={m.fg}reduceMotion={f}/>
              <$ font={13}fontWeight="heavy"foregroundStyle={m.muted}padding={{bottom:3}}>
                {g(k,"profileDaysUnit")}
              </$>
            </Ye>
          </Ye>
          {b?<$ font={12}fontWeight="bold"foregroundStyle={m.subtle}padding={{top:6}}>
              {b}
            </$>:null}
        </Mr>

        <Ee frame={{height:14}}/>

        {}
        <Ee alignment="center"spacing={0}padding={{leading:16,trailing:16,top:16,bottom:18}}frame={{maxWidth:"infinity"}}background={De(m)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Qa radius={24}color={m.border}/>}>
          <$ font={12}fontWeight="heavy"kerning={.48}foregroundStyle={m.muted}>
            {g(k,"profileVolumeTitle")}
          </$>
          <Ee frame={{height:12}}/>
          <Ye alignment="bottom"spacing={6}>
            <Na value={o.volumeByRange[i]}fontSize={58}lineHeight={58}letterSpacing={-.58}color={m.fg}reduceMotion={f}/>
            <$ font={20}fontWeight="heavy"fontWidth="condensed"foregroundStyle={m.muted}padding={{bottom:6}}>
              {g(k,"workoutUnitKg")}
            </$>
          </Ye>
          <Ee frame={{height:18}}/>
          <Ee frame={{width:238}}>
            <Xr options={[{value:"day",label:g(k,"profileRangeDay")},{value:"week",label:g(k,"profileRangeWeek")},{value:"month",label:g(k,"profileRangeMonth")},{value:"year",label:g(k,"profileRangeYear")}]}selected={i}onSelect={a}/>
          </Ee>
        </Ee>

        <Ee frame={{height:14}}/>

        {}
        <Mr padding={0}palette={m}>
          <Kr icon="externaldrive"title={g(k,"dataManagement")}trailingValue={T}palette={m}onTap={()=>v("data")}/>
          <Sn fill={C}frame={{maxWidth:"infinity",height:1}}/>
          <Kr icon="folder.badge.plus"title={g(k,"profileSkillsTitle")}palette={m}onTap={()=>v("skills")}/>
          <Sn fill={C}frame={{maxWidth:"infinity",height:1}}/>
          <Kr icon="info.circle"title={g(k,"aboutYours")}trailingValue={Ma}trailingNumeric={!0}palette={m}onTap={()=>h("about")}/>
        </Mr>

        <Ee frame={{height:14}}/>

        {}
        <Mr padding={0}palette={m}>
          <Kr icon="gearshape"title={g(k,"settingsTitle")}palette={m}onTap={()=>v("settings")}/>
        </Mr>

        <Tn action={e}buttonStyle="plain"padding={{top:20}}>
          <$ font={16}fontWeight="semibold"foregroundStyle={m.fg}frame={{maxWidth:"infinity",minHeight:48}}background={<Ft palette={m}radius={24}/>}>
            {Z(k,"退出有思","Exit Yours","Yoursを終了")}
          </$>
        </Tn>
      </Ee>
    </Ct>}import{Button as Zr,DragGesture as Ph,FlowLayout as Dh,HStack as In,Image as _r,Rectangle as Ua,RoundedRectangle as Au,SecureField as Bh,Spacer as En,Text as Ge,TextField as _c,VStack as Je,ZStack as Su,useEffect as bu,useRef as vu,useState as Mt}from"scripting";function Ih(e){return e.brightness==="light"?"rgba(63, 143, 91, 0.16)":"rgba(95, 170, 115, 0.18)"}function Rh(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Lr({radius:e,color:t,lineWidth:n=1}){return<Au cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:t,strokeStyle:{lineWidth:n}}}allowsHitTesting={!1}/>}function Tu({label:e,onPressed:t,primary:n=!1,enabled:r=!0,palette:o}){let i=n?"#FFFFFF":o.fg,a=n?o.accent:o.surface;return<Zr action={()=>{r&&t()}}buttonStyle="plain"disabled={!r}frame={{maxWidth:"infinity"}}opacity={r?1:.4}>
      <In padding={{horizontal:16}}frame={{maxWidth:"infinity",height:50}}background={a}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={n?void 0:<Lr radius={16}color={o.border}/>}>
        <En/>
        <Ge font={15}fontWeight="heavy"foregroundStyle={i}lineLimit={1}>
          {e}
        </Ge>
        <En/>
      </In>
    </Zr>}function Gs({locked:e=!1,isLandscapeTablet:t=!1,palette:n,onDismiss:r,children:o}){return<Su alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      <Ua fill="rgba(0, 0, 0, 0.34)"frame={{maxWidth:"infinity",maxHeight:"infinity"}}onTapGesture={()=>{e||r()}}/>
      <Je alignment="center"spacing={0}padding={{leading:8,trailing:8,bottom:8}}frame={{maxWidth:t?520:"infinity"}}>
        <Je alignment="leading"spacing={0}padding={{leading:20,trailing:20,top:10,bottom:22}}frame={{maxWidth:"infinity"}}background={n.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Lr radius={28}color={n.border}/>}shadow={{color:"rgba(0, 0, 0, 0.22)",radius:24,y:12}}>
          <In frame={{maxWidth:"infinity"}}padding={{bottom:14}}background="rgba(0, 0, 0, 0.001)"gesture={Ph({minDistance:8}).onEnded(i=>{!e&&i.translation.height>44&&r()})}>
            <En/>
            <Au cornerRadius={3}fill={n.border}frame={{width:38,height:5}}/>
            <En/>
          </In>
          {o}
        </Je>
      </Je>
    </Su>}function Js({icon:e,title:t,value:n,failed:r,palette:o,onTap:i}){let a=r?o.danger:o.muted;return<Zr action={i}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      <In spacing={12}padding={{horizontal:16,vertical:8}}frame={{maxWidth:"infinity",minHeight:56}}background="rgba(0, 0, 0, 0.001)">
        <_r systemName={e}font={17}foregroundStyle={o.muted}frame={{width:20}}/>
        <Ge font={15}fontWeight="bold"foregroundStyle={o.fg}lineLimit={1}>
          {t}
        </Ge>
        <En/>
        {n?<Ge font={13}foregroundStyle={a}lineLimit={1}>
            {n}
          </Ge>:null}
        <_r systemName="arrow.up.right.square"font={15}foregroundStyle={o.subtle}/>
      </In>
    </Zr>}function Eu({locale:e,palette:t,isLandscapeTablet:n=!1,onDismiss:r}){let[o,i]=Mt(null),a=vu(null);bu(()=>()=>{a.current&&clearTimeout(a.current)},[]);async function l(s,d){let c=!1;try{c=await Safari.openURL(d)}catch{c=!1}c||(a.current&&clearTimeout(a.current),i(s),a.current=setTimeout(()=>i(null),2e3))}let u=Rh(t);return<Gs isLandscapeTablet={n}palette={t}onDismiss={r}>
      <Je alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
        <In spacing={14}padding={{top:4,bottom:18}}frame={{maxWidth:"infinity"}}>
          <Yr size={58}palette={t}/>
          <Je alignment="leading"spacing={3}>
            <Ge font={22}fontWeight="heavy"foregroundStyle={t.fg}>
              {g(e,"aboutBrandTitle")}
            </Ge>
            <Ge font={13}foregroundStyle={t.muted}>
              {g(e,"aboutVersionLine",{version:Ma})}
            </Ge>
          </Je>
          <En/>
        </In>

        <Je alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}background={t.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Lr radius={24}color={t.border}/>}>
          <Js icon="globe"title={g(e,"aboutWebsiteTitle")}value={o==="web"?g(e,"aboutLinkOpenFailed"):Qs(Fs)}failed={o==="web"}palette={t}onTap={()=>{l("web",Fs)}}/>
          <Ua fill={u}frame={{maxWidth:"infinity",height:1}}/>
          <Js icon="checkmark.shield"title={g(e,"privacyPolicy")}value={o==="privacy"?g(e,"aboutLinkOpenFailed"):null}failed={o==="privacy"}palette={t}onTap={()=>{l("privacy",Yc)}}/>
          <Ua fill={u}frame={{maxWidth:"infinity",height:1}}/>
          <Js icon="chevron.left.forwardslash.chevron.right"title={g(e,"aboutGithubTitle")}value={o==="github"?g(e,"aboutLinkOpenFailed"):Qs(zs)}failed={o==="github"}palette={t}onTap={()=>{l("github",zs)}}/>
        </Je>
      </Je>
    </Gs>}function $c({icon:e,title:t,subtitle:n,enabled:r,palette:o,onTap:i}){return<Zr action={()=>{r&&i()}}buttonStyle="plain"disabled={!r}frame={{maxWidth:"infinity"}}opacity={r?1:.45}>
      <In spacing={12}padding={{horizontal:16,vertical:10}}frame={{maxWidth:"infinity",minHeight:66}}background={De(o)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Lr radius={18}color={o.border}/>}>
        <_r systemName={e}font={20}foregroundStyle={o.accent}frame={{width:24}}/>
        <Je alignment="leading"spacing={2}>
          <Ge font={15}fontWeight="heavy"foregroundStyle={o.fg}lineLimit={1}>
            {t}
          </Ge>
          <Ge font={12}foregroundStyle={o.muted}lineLimit={2}>
            {n}
          </Ge>
        </Je>
        <En/>
        <_r systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={o.subtle}/>
      </In>
    </Zr>}function Cu({iCloudStatus:e,latestICloudExportedAt:t,locale:n,palette:r,isLandscapeTablet:o=!1,onPickFile:i,onPickICloud:a,onRestoreFile:l,onDismiss:u}){let[s,d]=Mt("source"),[c,f]=Mt(null),[p,m]=Mt(!1),[h,y]=Mt(!1),[v,k]=Mt(null),[b,T]=Mt("");async function C(S){if(!(p||h)){m(!0),k(null);try{let x=S?await a():await i();if(!x){m(!1);return}f(x),d("confirm")}catch(x){k(x instanceof Error?x.message:String(x))}finally{m(!1)}}}async function P(){if(!(!c||h)){y(!0),k(null);try{let S=await l(c);T(S.safetyBackupName),d("done")}catch(S){k(S instanceof Error?S.message:String(S))}finally{y(!1)}}}let w=e.available,D=w?t?g(n,"restoreSourceICloudRecent",{time:Vr(t)}):g(n,"restoreSourceICloudPick"):e.state==="signedOut"?g(n,"dataICloudSignedOut"):g(n,"dataICloudUnavailable"),A=[];return c?.name&&A.push(c.name),c?.modifiedAtMs&&A.push(Vr(c.modifiedAtMs)),c?.fromICloud&&A.push(g(n,"restoreSourceICloud")),<Gs locked={h}isLandscapeTablet={o}palette={r}onDismiss={u}>
      {s==="source"?<Je alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
          <Ge font={24}fontWeight="heavy"foregroundStyle={r.fg}>
            {g(n,"restoreSourceTitle")}
          </Ge>
          <Je frame={{height:14}}/>
          <$c icon="doc"title={g(n,"restoreSourceFile")}subtitle={g(n,"restoreSourceFileSub")}enabled={!p}palette={r}onTap={()=>{C(!1)}}/>
          <Je frame={{height:10}}/>
          <$c icon="icloud"title={g(n,"restoreSourceICloud")}subtitle={D}enabled={!p&&w}palette={r}onTap={()=>{C(!0)}}/>
          {v?<Ge font={13}fontWeight="bold"foregroundStyle={r.danger}padding={{top:10}}>
              {v}
            </Ge>:null}
        </Je>:s==="confirm"?<Je alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
          <Ge font={24}fontWeight="heavy"foregroundStyle={r.fg}>
            {g(n,"restoreConfirmTitle")}
          </Ge>
          <Je frame={{height:14}}/>
          <In spacing={12}padding={{horizontal:16,vertical:14}}frame={{maxWidth:"infinity"}}background={De(r)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Lr radius={18}color={r.border}/>}>
            <_r systemName="archivebox"font={20}foregroundStyle={r.accent}/>
            <Je alignment="leading"spacing={2}>
              <Ge font={15}fontWeight="heavy"foregroundStyle={r.fg}>
                {g(n,"restoreDefaultLabel")}
              </Ge>
              {A.length>0?<Ge font={13}foregroundStyle={r.muted}lineLimit={2}>
                  {A.join(" · ")}
                </Ge>:null}
            </Je>
            <En/>
          </In>
          <Ge font={14}foregroundStyle={r.muted}lineSpacing={4}padding={{top:12}}>
            {g(n,"restoreConfirmWarn")}
          </Ge>
          {v?<Ge font={13}fontWeight="bold"foregroundStyle={r.danger}padding={{top:10}}>
              {v}
            </Ge>:null}
          <Je frame={{height:18}}/>
          <Eo title={h?g(n,"restoreInProgress"):g(n,"restoreHoldAction")}holdHint={g(n,"restoreHoldAction")}durationMs={1300}danger={!0}expand={!0}locale={n}palette={r}onConfirm={()=>{P()}}/>
        </Je>:<Je alignment="center"spacing={0}frame={{maxWidth:"infinity"}}>
          <Je frame={{height:8}}/>
          <Su frame={{width:58,height:58}}background={Ih(r)}clipShape="circle">
            <_r systemName="checkmark"font={26}fontWeight="bold"foregroundStyle={r.success}/>
          </Su>
          <Je frame={{height:12}}/>
          <Ge font={20}fontWeight="heavy"foregroundStyle={r.fg}>
            {g(n,"restoreDoneTitle")}
          </Ge>
          {b?<Ge font={13}foregroundStyle={r.muted}multilineTextAlignment="center"padding={{top:6}}>
              {g(n,"restoreDoneSafety",{name:b})}
            </Ge>:null}
          <Je frame={{height:22}}/>
          <Tu label={g(n,"restoreDoneOk")}primary={!0}palette={r}onPressed={u}/>
        </Je>}
    </Gs>}function Pu({initialUrl:e,initialToken:t,locale:n,palette:r,isLandscapeTablet:o=!1,onTestConnection:i,onCopyDiagnostics:a,onSave:l,onDismiss:u}){let[s,d]=Mt(e),[c,f]=Mt(t),[p,m]=Mt(!0),[h,y]=Mt(!1),[v,k]=Mt(!1),[b,T]=Mt(!1),[C,P]=Mt(!1),[w,D]=Mt(!1),[A,S]=Mt(null),[x,E]=Mt(!1),R=vu(null);bu(()=>()=>{R.current&&clearTimeout(R.current)},[]);let W=e.trim().length>0,M=s.trim().length>0;function Y(){P(!1),D(!1),S(null)}async function U(){if(!(!M||b)){T(!0),Y();try{let H=await i({baseUrl:s.trim(),apiToken:c.trim()});P(H.available),D(!H.available),S(H.available?H:null)}catch{P(!1),D(!0),S(null)}finally{T(!1)}}}async function I(){await a({baseUrl:s.trim(),apiToken:c.trim()}),R.current&&clearTimeout(R.current),E(!0),R.current=setTimeout(()=>E(!1),1500)}async function J(){await l({baseUrl:s.trim(),apiToken:c.trim()},A),u()}async function V(){await l({baseUrl:"",apiToken:""},null),u()}let Se=b?r.subtle:C?r.success:r.danger;return<Gs isLandscapeTablet={o}palette={r}onDismiss={u}>
      <Je alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
        <Ge font={24}fontWeight="heavy"foregroundStyle={r.fg}>
          {g(n,"serverSync")}
        </Ge>

        <Je frame={{height:16}}/>
        <Ge font={12}fontWeight="heavy"foregroundStyle={r.muted}>
          {g(n,"serverFieldUrl")}
        </Ge>
        <Je frame={{height:8}}/>
        <In padding={{horizontal:14,vertical:12}}frame={{maxWidth:"infinity"}}background={De(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Lr radius={16}color={h?r.accent:r.border}lineWidth={h?1.5:1}/>}>
          <_c title={g(n,"serverFieldUrl")}prompt="https://backup.example.com"value={s}onChanged={H=>{d(H),Y()}}autofocus={!W}onFocus={()=>y(!0)}onBlur={()=>y(!1)}font={15}foregroundStyle={r.fg}tint={r.accent}/>
        </In>

        <Je frame={{height:18}}/>
        <In spacing={5}>
          <Ge font={12}fontWeight="heavy"foregroundStyle={r.muted}>
            {g(n,"serverFieldApiKey")}
          </Ge>
          <Ge font={12}fontWeight="bold"foregroundStyle={r.subtle}>
            {g(n,"serverFieldOptional")}
          </Ge>
          <En/>
        </In>
        <Je frame={{height:8}}/>
        <In spacing={8}padding={{leading:14,trailing:10,vertical:10}}frame={{maxWidth:"infinity"}}background={De(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Lr radius={16}color={v?r.accent:r.border}lineWidth={v?1.5:1}/>}>
          {p?<Bh title={g(n,"serverFieldApiKey")}prompt={g(n,"serverFieldApiKeyHint")}value={c}onChanged={H=>{f(H),Y()}}onFocus={()=>k(!0)}onBlur={()=>k(!1)}/>:<_c title={g(n,"serverFieldApiKey")}prompt={g(n,"serverFieldApiKeyHint")}value={c}onChanged={H=>{f(H),Y()}}onFocus={()=>k(!0)}onBlur={()=>k(!1)}font={15}foregroundStyle={r.fg}tint={r.accent}/>}
          <En/>
          <Zr action={()=>m(H=>!H)}buttonStyle="plain"accessibilityLabel={p?g(n,"serverShowKeyTooltip"):g(n,"serverHideKeyTooltip")}>
            <_r systemName={p?"eye":"eye.slash"}font={16}foregroundStyle={p?r.subtle:r.accent}frame={{width:28,height:28}}/>
          </Zr>
        </In>

        <Je frame={{height:16}}/>
        <In spacing={12}frame={{maxWidth:"infinity"}}>
          <Zr action={()=>{U()}}buttonStyle="plain"disabled={!M||b}opacity={M&&!b?1:.45}>
            <In padding={{horizontal:16}}frame={{height:42}}background={De(r)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Lr radius={14}color={r.border}/>}>
              <Ge font={14}fontWeight="heavy"foregroundStyle={r.fg}lineLimit={1}>
                {g(n,"serverTestBtn")}
              </Ge>
            </In>
          </Zr>

          {b||C||w?<Dh spacing={7}horizontalSpacing={7}verticalSpacing={4}>
              <Ua fill={Se}frame={{width:8,height:8}}clipShape="circle"/>
              {b?null:<Ge font={13}fontWeight="bold"foregroundStyle={r.muted}lineLimit={1}>
                  {C?g(n,"serverTestAvailable",{count:A?.eventCount??0}):g(n,"serverTestFailed")}
                </Ge>}
              {C||w?<Zr action={()=>{I()}}buttonStyle="plain">
                  <Ge font={13}fontWeight="heavy"foregroundStyle={r.accent}lineLimit={1}>
                    {x?g(n,"serverCopied"):g(n,"serverCopyDiagnostics")}
                  </Ge>
                </Zr>:null}
            </Dh>:null}
          <En/>
        </In>

        <Je frame={{height:22}}/>
        <Tu label={g(n,"commonSave")}primary={!0}palette={r}onPressed={()=>{J()}}/>

        {W?<In padding={{top:10}}frame={{maxWidth:"infinity"}}>
            <En/>
            <Zr action={()=>{V()}}buttonStyle="plain">
              <Ge font={15}fontWeight="heavy"foregroundStyle={r.danger}>
                {g(n,"serverClearBtn")}
              </Ge>
            </Zr>
            <En/>
          </In>:null}
      </Je>
    </Gs>}import{Button as Rn,DragGesture as Uh,GeometryReader as Yh,HStack as $t,Image as So,RoundedRectangle as Un,Spacer as Xt,Text as Re,TextField as Cr,VStack as At,ZStack as Qn,useEffect as Sg,useMemo as bg,useRef as Xh,useState as Pr}from"scripting";function Du(e,t,n){if(!e.active||e.targetFlat!==t||e.highlightUntilMs==null)return null;let r=e.highlightUntilMs-1100;return n>=r&&n<r+1e3?r:null}function Fn(){return{active:!1,startedAtMs:0,plannedSeconds:0,deadlineMs:0,targetFlat:null,sourceLogId:null,overtimeTriggered:!1,highlightUntilMs:null}}function Bu(e,t,n,r){let o=Math.max(0,Math.min(3600,Math.round(t)));return o<=0||n==null?Fn():{active:!0,startedAtMs:e,plannedSeconds:o,deadlineMs:e+o*1e3,targetFlat:n,sourceLogId:r,overtimeTriggered:!1,highlightUntilMs:null}}function Iu(e,t,n){if(!e.active)return e;let r=Math.max(0,(n-e.startedAtMs)/1e3),o=e.plannedSeconds+t,i=Math.ceil(r)+5;if(t<0){if(e.plannedSeconds<=i)return e;o=Math.max(i,o)}else o=Math.min(3600,Math.max(5,o));let a=e.startedAtMs+o*1e3,l=n>=a;return{...e,plannedSeconds:o,deadlineMs:a,adjusted:e.adjusted||o!==e.plannedSeconds,highlightUntilMs:l?e.highlightUntilMs:null}}function Qi(e,t){if(!e.active||e.plannedSeconds<=0)return{nextState:e,snapshot:{active:!1,targetFlat:null,remainingSeconds:0,overtimeSeconds:0,isOvertime:!1,progress:0,elapsedSeconds:0,plannedSeconds:0,shouldFireOvertimeHaptic:!1,isHighlighted:!1}};let n=Math.max(0,t-e.startedAtMs),r=e.deadlineMs-t,o=r<=0,i=!1,a=e;o&&!e.overtimeTriggered&&(i=!0,a={...e,overtimeTriggered:!0,highlightUntilMs:t+1100});let l=o?-Math.floor(-r/1e3):Math.ceil(r/1e3),u=o?Math.floor(-r/1e3):0,s=Math.max(0,Math.min(1,r/(e.plannedSeconds*1e3))),d=a.highlightUntilMs!=null&&t<a.highlightUntilMs;return{nextState:a,snapshot:{active:!0,targetFlat:e.targetFlat,remainingSeconds:l,overtimeSeconds:u,isOvertime:o,progress:s,elapsedSeconds:Math.floor(n/1e3),plannedSeconds:e.plannedSeconds,shouldFireOvertimeHaptic:i,isHighlighted:d}}}function Wo(e){let t=e<0,n=Math.abs(Math.floor(e)),r=Math.floor(n/60),o=n%60,i=`${r}:${String(o).padStart(2,"0")}`;return t?`+${i}`:i}import{Button as $r,Canvas as Qo,Circle as Nh,Device as Mh,DragGesture as Lh,HStack as Er,Image as Vs,Rectangle as Ks,RoundedRectangle as Hr,Spacer as Ao,Text as Lt,TextField as Hh,TimelineCanvas as Zs,VStack as Oh,ZStack as Cn,useEffect as _s,useMemo as zo,useRef as Hu,useState as $s}from"scripting";function Ru(e,t,n){let r=n?.padX??6,o=n?.gapIn??2,i=n?.gapOut??5,a=[],l=[];if(t.length>0&&e>r*2){let m=t.reduce((h,y)=>h+Math.max(1,y),0);if(m>0){let h=Math.max(1,e-r*2-i*Math.max(0,t.length-1)),y=r;for(let v of t){let k=Math.max(1,v),b=h*k/m,T=Math.max(2,(b-o*Math.max(0,k-1))/k);for(let C=0;C<k;C++)a.push({x:y,y:5,width:T,height:16}),l.push(y+T/2),y+=T+o;y+=i-o}}}let u=l.length===0,s=u?0:l[0],d=u?0:l[l.length-1];return{width:e,segs:a,centers:l,isEmpty:u,minX:s,maxX:d,clampX:m=>u?0:Math.max(s,Math.min(d,m)),xFor:m=>{if(u)return 0;if(l.length===1)return l[0];let h=Math.max(0,Math.min(l.length-1,m)),y=Math.min(l.length-2,Math.floor(h));return l[y]+(l[y+1]-l[y])*(h-y)},posFor:m=>{if(l.length<=1||m<=l[0])return 0;let h=0,y=l.length-1;if(m>=l[y])return y;for(;y-h>1;){let v=h+y>>>1;l[v]<m?h=v:y=v}return h+(m-l[h])/(l[y]-l[h])}}}function Nu(e,t){let n=null,r=NaN;return({touchId:o,phase:i,location:a})=>{i==="began"&&n==null&&(n=o),n===o&&(i==="ended"||i==="cancelled"?(n=null,r=NaN,t(i==="ended"?a.x:null)):r!==a.x&&(r=a.x,e(r)))}}function Wh(e){let t=e.replace("#",""),n=parseInt(t.slice(0,2),16)||0,r=parseInt(t.slice(2,4),16)||0,o=parseInt(t.slice(4,6),16)||0;return[n,r,o]}function Yt(e,t){let[n,r,o]=Wh(e);return`rgba(${n}, ${r}, ${o}, ${t})`}function Fh(e,t){return e==="done"?t.success:e==="expected"?t.accent:t.subtle}function Fo(e,t,n,r,o,i){let a=Math.min(i,r/2,o/2);e.beginPath(),e.moveTo(t+a,n),e.lineTo(t+r-a,n),e.quadraticCurveTo(t+r,n,t+r,n+a),e.lineTo(t+r,n+o-a),e.quadraticCurveTo(t+r,n+o,t+r-a,n+o),e.lineTo(t+a,n+o),e.quadraticCurveTo(t,n+o,t,n+o-a),e.lineTo(t,n+a),e.quadraticCurveTo(t,n,t+a,n),e.closePath()}function Fu({setNumber:e,status:t,statusColor:n,cardCenterY:r,parallaxDx:o,palette:i}){let a=i.brightness==="light",l=a?.5:.62,u=Math.max(88,r-220),s=zo(()=><Qo opaque={!1}allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(d,c)=>{let f=c.width/2,p=r,h=d.createRadialGradient(f,p,0,f,p,270);a?t==="pending"?(h.addColorStop(0,Yt(n,.22)),h.addColorStop(.55,Yt(n,.09)),h.addColorStop(1,Yt(n,0))):(h.addColorStop(0,Yt(n,.36)),h.addColorStop(.55,Yt(n,.15)),h.addColorStop(1,Yt(n,0))):(h.addColorStop(0,Yt(n,.54)),h.addColorStop(.52,Yt(n,.26)),h.addColorStop(1,Yt(n,0))),d.fillStyle=h,d.fillRect(0,0,c.width,c.height)}}/>,[a,t,n,r]);return<Cn alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity",alignment:"topLeading"}}allowsHitTesting={!1}clipped={!0}>
      {s}
      {}
      <Er frame={{maxWidth:"infinity"}}padding={{top:u,trailing:e===1?8:-16}}>
        <Ao/>
        <Lt font={480}fontWeight="heavy"fontWidth="condensed"kerning={e>=10?-24:0}fixedSize={!0}lineLimit={1}foregroundStyle={n}opacity={l}offset={{x:o,y:0}}>
          {String(e)}
        </Lt>
      </Er>
    </Cn>}function Qu({width:e,height:t,radius:n=30,status:r,dimAlpha:o=0,palette:i,children:a}){let l=i.brightness==="light",u=Fh(r,i),s=zo(()=><Qo opaque={!1}allowsHitTesting={!1}frame={{width:e,height:t}}draw={(c,f)=>{let p=f.width,m=f.height,h=c.createLinearGradient(0,0,p*.55,m);if(l?r==="expected"?(h.addColorStop(0,"rgba(255, 255, 255, 0.90)"),h.addColorStop(.52,"rgba(255, 248, 242, 0.78)"),h.addColorStop(1,"rgba(255, 244, 234, 0.86)")):r==="done"?(h.addColorStop(0,"rgba(255, 255, 255, 0.90)"),h.addColorStop(.52,"rgba(243, 252, 246, 0.78)"),h.addColorStop(1,"rgba(235, 249, 240, 0.86)")):(h.addColorStop(0,"rgba(255, 255, 255, 0.92)"),h.addColorStop(.52,"rgba(248, 248, 251, 0.80)"),h.addColorStop(1,"rgba(244, 244, 248, 0.88)")):(h.addColorStop(0,"rgba(44, 44, 58, 0.78)"),h.addColorStop(.52,"rgba(32, 32, 44, 0.68)"),h.addColorStop(1,"rgba(38, 38, 52, 0.74)")),c.fillStyle=h,c.fillRect(0,0,p,m),!l){let v=c.createRadialGradient(p*.82,m*.86,0,p*.82,m*.86,p*.85);v.addColorStop(0,Yt(u,r==="pending"?.08:.16)),v.addColorStop(1,Yt(u,0)),c.fillStyle=v,c.fillRect(0,0,p,m)}let y=c.createRadialGradient(p*.3,-m*.06,0,p*.3,-m*.06,p*.75);y.addColorStop(0,l?"rgba(255, 255, 255, 0.30)":"rgba(255, 255, 255, 0.12)"),y.addColorStop(.65,"rgba(255, 255, 255, 0)"),c.fillStyle=y,c.fillRect(0,0,p,m)}}/>,[e,t,l,r,u]),d=zo(()=><Qo opaque={!1}allowsHitTesting={!1}frame={{width:e,height:t}}draw={(c,f)=>{let p=f.width,m=f.height,h=r==="done"?i.success:i.accent,y=c.createLinearGradient(0,0,6,0);y.addColorStop(0,Yt(h,l?.18:.22)),y.addColorStop(1,Yt(h,0)),c.fillStyle=y,c.fillRect(0,0,6,m);let v=r==="done"?i.success:"#5A96FF",k=c.createLinearGradient(p,0,p-6,0);k.addColorStop(0,Yt(v,l?.15:.2)),k.addColorStop(1,Yt(v,0)),c.fillStyle=k,c.fillRect(p-6,0,6,m);let b=c.createLinearGradient(0,0,p*.75,m);b.addColorStop(0,l?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.38)"),b.addColorStop(.35,l?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.12)"),b.addColorStop(.6,"rgba(255, 255, 255, 0.02)"),b.addColorStop(1,r==="pending"?l?"rgba(0, 0, 0, 0.12)":"rgba(255, 255, 255, 0.16)":Yt(u,.82)),c.strokeStyle=b,c.lineWidth=1.5,Fo(c,.75,.75,p-1.5,m-1.5,n-.75),c.stroke()}}/>,[e,t,n,l,r,u,i.success,i.accent]);return<Cn frame={{width:e,height:t}}clipShape={{type:"rect",cornerRadius:n,style:"continuous"}}shadow={{color:l?"rgba(30, 30, 36, 0.14)":"rgba(0, 0, 0, 0.50)",radius:28,y:14}}>
      {s}
      {a??null}
      {d}
      <Ks fill={i.bg}frame={{width:e,height:t}}opacity={o>.005?Math.min(.45,o):0}allowsHitTesting={!1}/>
    </Cn>}function Uu(e){let[,t]=$s(0),n=Math.max(0,e-Date.now()),r=Math.ceil(n/1e3);return _s(()=>{if(!r)return;let o=setTimeout(()=>t(i=>i+1),n-(r-1)*1e3);return()=>clearTimeout(o)},[e,r,n]),Wo(r)}function Yu({deadlineMs:e,palette:t,onTap:n}){let r=t.brightness==="light";return<$r action={n}buttonStyle="plain">
      <Er spacing={4}padding={{horizontal:11}}frame={{height:30}}background={r?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.18)"}clipShape={{type:"capsule",style:"continuous"}}>
        <Vs systemName="timer"font={13}fontWeight="semibold"foregroundStyle={t.accent}/>
        <Lt font={14}fontWeight="heavy"foregroundStyle={t.accent}monospacedDigit={!0}lineLimit={1}>
          {Uu(e)}
        </Lt>
      </Er>
    </$r>}function zh(e,t,n,r){let o=r.brightness==="light",i=t.segs.length;for(let a=0;a<i;a++){let l=t.segs[a],u=n[a];if(!u)continue;let s=Math.min(4,l.height/2);u.status==="done"?(e.fillStyle=r.success,Fo(e,l.x,l.y,l.width,l.height,s),e.fill()):u.isRestingHere?(e.fillStyle=o?"rgba(216, 111, 50, 0.24)":"rgba(232, 121, 58, 0.26)",Fo(e,l.x,l.y,l.width,l.height,s),e.fill()):u.status==="expected"?(e.fillStyle=r.accent,Fo(e,l.x,l.y,l.width,l.height,s),e.fill()):(e.fillStyle=o?"rgba(0, 0, 0, 0.09)":"rgba(255, 255, 255, 0.12)",Fo(e,l.x,l.y,l.width,l.height,s),e.fill())}}function Ou(e,t,n,r){e.fillStyle=n,Fo(e,t.x,t.y,Math.max(2,t.width*r),t.height,4),e.fill()}function Uo(e,t=1e3){let[,n]=$s(0);_s(()=>{if(!e)return;let r=setInterval(()=>n(o=>o+1),t);return()=>clearInterval(r)},[e,t])}var Xu=100;function Ya({deadlineMs:e,plannedSeconds:t}){return Math.max(0,Math.min(1,(e-Date.now())/(t*1e3)))}function Ju({items:e,setsPerExercise:t,exerciseLabels:n,activeExerciseIndex:r,viewedFlatIndex:o,restTimer:i,trackWidth:a,locale:l,palette:u,reduceMotion:s,dragging:d,onScrubPreview:c,onScrubEnd:f}){let p=Math.max(120,a),m=zo(()=>Ru(p,t),[p,t]),h=Hu(Math.round(o));d||(h.current=Math.round(o));let y=Hu({geom:m,onScrubPreview:c,onScrubEnd:f});y.current={geom:m,onScrubPreview:c,onScrubEnd:f};let v=zo(()=>{function M(U){let I=y.current.geom.posFor(U),J=Math.round(I);y.current.onScrubPreview(I),J!==h.current&&(h.current=J,HapticFeedback.selection())}function Y(U){let{geom:I,onScrubEnd:J}=y.current;J(U==null?null:Math.round(I.posFor(U)))}return parseInt(Mh.systemVersion,10)>=18?{onTouchGesture:{onEvent:Nu(M,Y)}}:{highPriorityGesture:Lh({minDistance:0,coordinateSpace:"local"}).onChanged(U=>M(U.location.x)).onEnded(U=>Y(U.location.x))}},[]),k=zo(()=><Qo opaque={!1}allowsHitTesting={!1}frame={{width:p,height:26}}draw={M=>zh(M,m,e,u)}/>,[m,e,u]),b=i?.targetFlat!=null?m.segs[i.targetFlat]:null;Uo(!!b&&s,Xu);let T=e.length;if(T===0)return null;let C=Math.max(0,Math.min(T-1,o)),P=Math.max(0,Math.min(T-1,Math.round(C))),w=m.xFor(C),D=d?76:34,A=d?44:22,S=e[P],x=S?.status==="done"?u.success:S?.status==="expected"||S?.isRestingHere?u.accent:u.subtle,E=u.brightness==="light",R=168,W=Math.max(R/2,Math.min(p-R/2,w));return<Oh spacing={0}padding={{horizontal:18,top:4}}frame={{maxWidth:"infinity"}}>
      {}
      <Er spacing={4}padding={{horizontal:6,bottom:4}}frame={{maxWidth:"infinity",height:18}}opacity={d?.15:1}>
        {t.length>3?<Er spacing={8}frame={{maxWidth:"infinity"}}>
            <Lt font={11}fontWeight="bold"foregroundStyle={u.fg}lineLimit={1}>
              {n[r]??""}
            </Lt>
            <Ao/>
            <Lt font={11}fontWeight="bold"foregroundStyle={u.subtle}monospacedDigit={!0}>
              {`${r+1} / ${t.length}`}
            </Lt>
          </Er>:t.map((M,Y)=><Lt key={`lbl-${Y}`}font={10}fontWeight="bold"foregroundStyle={Y===r?u.fg:u.subtle}lineLimit={1}frame={{maxWidth:"infinity",alignment:"leading"}}>
              {n[Y]??""}
            </Lt>)}
      </Er>

      {}
      <Cn alignment="topLeading"frame={{width:p,height:48,alignment:"topLeading"}}background="rgba(0, 0, 0, 0.001)"contentShape={{type:"rect",cornerRadius:16}}{...v}>
        {}
        <Cn frame={{width:p,height:26}}background={u.controlOverlay}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Hr cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:u.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}offset={{x:0,y:10}}allowsHitTesting={!1}>
          {k}
          {b&&i?s?<Qo opaque={!1}allowsHitTesting={!1}frame={{width:p,height:26}}draw={M=>Ou(M,b,u.accent,1-Ya(i))}/>:<Zs opaque={!1}allowsHitTesting={!1}frame={{width:p,height:26}}draw={M=>Ou(M,b,u.accent,1-Ya(i))}/>:null}
        </Cn>

        {}
        <Cn frame={{width:D,height:A}}background={d?E?"rgba(255, 255, 255, 0.56)":"rgba(43, 43, 57, 0.56)":E?"rgba(255, 255, 255, 0.96)":"rgba(43, 43, 57, 0.92)"}clipShape={{type:"capsule",style:"continuous"}}overlay={<Hr cornerRadius={999}fill="clear"stroke={{shapeStyle:d?E?"rgba(255, 255, 255, 0.92)":"rgba(255, 255, 255, 0.36)":E?"rgba(0, 0, 0, 0.10)":"rgba(255, 255, 255, 0.24)",strokeStyle:{lineWidth:d?1.5:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.18)",radius:d?12:6,y:d?6:2}}offset={{x:w-D/2,y:23-A/2}}allowsHitTesting={!1}>
          <Nh fill={x}frame={{width:d?8:6,height:d?8:6}}opacity={d?.55:1}/>
        </Cn>

        {}
        {d&&S?<Er frame={{width:R}}offset={{x:W-R/2,y:-22}}allowsHitTesting={!1}>
            <Ao/>
            <Lt font={12}fontWeight="heavy"foregroundStyle={u.bg}padding={{horizontal:10,vertical:5}}background={u.fg}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}shadow={{color:"rgba(0, 0, 0, 0.20)",radius:10,y:4}}lineLimit={1}fixedSize={!0}>
              {g(l,"workoutScrubberTip",{exercise:S.exerciseName,set:S.setIndex})}
            </Lt>
            <Ao/>
          </Er>:null}
      </Cn>
    </Oh>}function Wu(e,{width:t,height:n},r,o,i){if(r<=.001||t<=0||n<=0)return;e.fillStyle="#FFFFFF";let a=n*(1-r)-9;if(i||r>=.999){let c=r>=.999?0:Math.max(0,a);e.fillRect(0,c,t,n-c);return}let l=o/2.6%1*2*Math.PI,u=2*Math.PI/90,s=a+4.5*Math.sin(l),d=4.5*u*Math.cos(l);e.beginPath(),e.moveTo(0,n),e.lineTo(0,s);for(let c=0;c<t;c+=15){let f=Math.min(t,c+15),p=(f-c)/3,m=l+f*u,h=a+4.5*Math.sin(m),y=4.5*u*Math.cos(m);e.bezierCurveTo(c+p,s+d*p,f-p,h-y*p,f,h),s=h,d=y}e.lineTo(t,n),e.closePath(),e.fill()}function Gu({restTimer:e,cardWidth:t,cardHeight:n,palette:r,reduceMotion:o,blurredCardContent:i}){Uo(o,Xu);let a=r.brightness==="light",l={width:t,height:n},u=o?<Qo opaque={!1}frame={l}draw={(s,d)=>Wu(s,d,Ya(e),0,!0)}/>:<Zs opaque={!1}frame={l}draw={(s,d,c)=>Wu(s,d,Ya(e),c,!1)}/>;return<Cn frame={l}allowsHitTesting={!1}mask={u}>
      <Cn frame={l}blur={{radius:9,opaque:!1}}saturation={a?1.2:1.35}>
        <Ks fill={a?"#FAEFE6":"#292832"}frame={l}/>
        {i}
      </Cn>
      <Ks fill={a?"rgba(255, 255, 255, 0.502)":"rgba(36, 36, 49, 0.322)"}frame={l}/>
    </Cn>}function Vu({deadlineMs:e,locale:t,palette:n,onAdjust:r,onSkip:o}){let i=n.brightness==="light",a=i?"rgba(255, 255, 255, 0.72)":"rgba(255, 255, 255, 0.10)",l=i?n.border:"rgba(255, 255, 255, 0.22)";return<Er spacing={6}padding={{leading:16,trailing:10,top:10,bottom:10}}frame={{maxWidth:"infinity"}}background={<Ft palette={n}radius={22}/>}>
      <Lt font={34}fontWeight="heavy"fontWidth="condensed"foregroundStyle={n.fg}monospacedDigit={!0}lineLimit={1}fixedSize={!0}>
        {Uu(e)}
      </Lt>
      <Ao/>

      <$r action={()=>{HapticFeedback.selection(),r(-15)}}buttonStyle="plain">
        <Cn frame={{width:44,height:38}}background={a}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Hr cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <Lt font={13}fontWeight="heavy"foregroundStyle={n.fg}monospacedDigit={!0}>
            −15
          </Lt>
        </Cn>
      </$r>

      <$r action={()=>{HapticFeedback.selection(),r(15)}}buttonStyle="plain">
        <Cn frame={{width:44,height:38}}background={a}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Hr cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <Lt font={13}fontWeight="heavy"foregroundStyle={n.fg}monospacedDigit={!0}>
            +15
          </Lt>
        </Cn>
      </$r>

      <$r action={()=>{HapticFeedback.lightImpact(),o()}}buttonStyle="plain">
        <Cn frame={{width:54,height:38}}background={n.fg}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}>
          <Lt font={13}fontWeight="heavy"foregroundStyle={n.bg}lineLimit={1}>
            {g(t,"workoutRestSkipShort")}
          </Lt>
        </Cn>
      </$r>
    </Er>}function Ku({startMs:e}){let[t,n]=$s(null);return _s(()=>{let r=setTimeout(()=>n(e),Math.max(0,e+1e3-Date.now()));return()=>clearTimeout(r)},[e]),t===e?null:<Zs opaque={!1}allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(r,o)=>{let i=Date.now()-e,a=Math.max(0,Math.min(1,i/1e3));if(a>=1)return;let l=1-Math.pow(1-a,2),u=-o.width*.7+o.width*2*l,s=o.width*.45;r.save(),r.translate(u+s*.5,o.height*.5),r.rotate(Math.atan(.3249));let d=r.createLinearGradient(-s*.5,0,s*.5,0);d.addColorStop(0,"rgba(255, 255, 255, 0)"),d.addColorStop(.5,"rgba(255, 255, 255, 0.65)"),d.addColorStop(1,"rgba(255, 255, 255, 0)"),r.fillStyle=d,r.fillRect(-s*.5,-o.height*.7,s,o.height*1.4),r.restore()}}/>}function Xa({label:e,unit:t,value:n,editable:r=!0,decimal:o=!1,palette:i,onChange:a,onStep:l}){let u=i.brightness==="light",s=u?"rgba(255, 255, 255, 0.92)":"rgba(255, 255, 255, 0.10)",d=u?i.border:"rgba(255, 255, 255, 0.22)";return<Er spacing={8}frame={{maxWidth:"infinity"}}>
      <Lt font={12}fontWeight="heavy"foregroundStyle={i.muted}lineLimit={1}frame={{width:34,alignment:"leading"}}>
        {e}
      </Lt>

      <$r action={()=>{r&&(HapticFeedback.selection(),l(-1))}}disabled={!r}buttonStyle="plain">
        <Cn frame={{width:46,height:46}}background={s}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Hr cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:d,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.08)",radius:6,y:3}}>
          <Lt font={22}fontWeight="bold"foregroundStyle={i.fg}>
            −
          </Lt>
        </Cn>
      </$r>

      <Cn frame={{minWidth:96,maxWidth:"infinity",height:48}}>
        {r?<Hh title={e}prompt="—"value={n}onChanged={a}keyboardType={o?"decimalPad":"numberPad"}font={36}fontWeight="heavy"fontWidth="condensed"minScaleFactor={.65}lineLimit={1}multilineTextAlignment="center"foregroundStyle={i.fg}monospacedDigit={!0}frame={{minWidth:96,maxWidth:"infinity",height:48}}/>:<Lt font={36}fontWeight="heavy"fontWidth="condensed"minScaleFactor={.65}lineLimit={1}foregroundStyle={n?i.fg:i.subtle}monospacedDigit={!0}>
            {n||"—"}
          </Lt>}
      </Cn>

      <$r action={()=>{r&&(HapticFeedback.selection(),l(1))}}disabled={!r}buttonStyle="plain">
        <Cn frame={{width:46,height:46}}background={s}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Hr cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:d,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.08)",radius:6,y:3}}>
          <Lt font={22}fontWeight="bold"foregroundStyle={i.fg}>
            +
          </Lt>
        </Cn>
      </$r>

      <Lt font={13}fontWeight="semibold"foregroundStyle={i.muted}lineLimit={1}frame={{width:28,alignment:"leading"}}>
        {t}
      </Lt>
    </Er>}function Zu({noteText:e,emptyLabel:t,palette:n,onTap:r}){let o=n.brightness==="light",i=e.trim().length>0,a=o?i?"rgba(255, 255, 255, 0.62)":"rgba(255, 255, 255, 0.42)":i?"rgba(255, 255, 255, 0.09)":"rgba(255, 255, 255, 0.05)",l=o?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.14)";return<Er spacing={7}padding={{horizontal:11,vertical:9}}frame={{maxWidth:"infinity",alignment:"leading"}}background={a}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Hr cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}onTapGesture={r}>
      <Vs systemName={i?"note.text":"square.and.pencil"}font={14}foregroundStyle={i?n.accent:n.muted}/>
      <Lt font={12.5}fontWeight={i?"semibold":"medium"}lineLimit={1}foregroundStyle={i?n.fg:n.muted}frame={{maxWidth:"infinity",alignment:"leading"}}>
        {i?e.trim():t}
      </Lt>
      <Vs systemName="chevron.right"font={12}foregroundStyle={n.subtle}/>
    </Er>}function Yo({label:e,tone:t,enabled:n,palette:r,onPressed:o}){let i=t==="accent",a=i?r.accent:r.surface,l=i?"#FFFFFF":r.fg,u=i?r.accentPressed:r.border;return<$r action={o}disabled={!n}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      <Er frame={{maxWidth:"infinity",height:58}}background={a}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={i?void 0:<Hr cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:u,radius:0,y:5}}opacity={n?1:.65}>
        <Ao/>
        <Lt font={17}fontWeight="heavy"foregroundStyle={l}lineLimit={1}>
          {e}
        </Lt>
        <Ao/>
      </Er>
    </$r>}function el(e){let t=[];for(let n=0;n<e.length;n++){let r=Kt(e[n].recordMode,e[n].targetSets);for(let o=1;o<=r;o++)t.push({exerciseIndex:n,setIndex:o})}return t}function Ui(e,t,n){let r=e.findIndex(o=>o.exerciseIndex===t&&o.setIndex===n);return r===-1?0:r}function Ja(e,t,n){let r=e[n];return r?t.some(o=>o.actionIndex===r.exerciseIndex&&o.setIndex===r.setIndex):!1}function Xo(e,t,n){let r=e.length;if(r===0)return null;for(let o=1;o<=r;o++){let i=(n+o+r)%r;if(!Ja(e,t,i))return i}return null}function $u(e,t,n,r){return e.length===0?null:r!=null&&r>=0&&r<e.length?r:n!=null&&n>=0&&n<e.length&&!Ja(e,t,n)?n:Xo(e,t,-1)}var Qh=.85,_u=400;function eg(e,t){let n=Math.max(1,t*Qh);return-e/n}function tg(e,t,n,r,o){if(o<=1)return 0;let i=o-1,a=e+eg(t,r),l=Math.round(a);return n<-_u&&l<=e?l=e+1:n>_u&&l>=e&&(l=e-1),Math.max(0,Math.min(i,l))}function ng(e,t,n,r){let o=e+eg(t,n),i=Math.max(0,Math.min(r-1,o));return i+(o-i)*.3}function rg(e,t,n=!1){let r=Math.max(0,Math.min(t-1,Math.floor(e))),o=n?Math.max(0,Math.floor(e-1.35)+1):r,i=[];for(let a=Math.min(t-1,r+4);a>=o;a--){let l=a-e;if(l>=3.8)continue;let u=Math.max(0,Math.min(1,(1-l)/.55));i.push({index:a,d:l,contentOpacity:u})}return i}function og(e,t=360,n=410){if(Math.abs(e)<5e-4)return{offsetX:0,offsetY:0,scale:1,rotateZDeg:0,rotateYDeg:0,opacity:1,dim:0};if(e<0){let s=-e;return{offsetX:-s*t*1.15,offsetY:s*28,scale:1,rotateZDeg:-s*15,rotateYDeg:s*24,opacity:s>1?Math.max(0,Math.min(1,1-(s-1)*1.2)):1,dim:0}}let r=Math.max(.76,1-e*.06),o=1200/(1200+e*30),i=r*o,a=-(e*15)-(1-i)*n/2,l=e>2.8?Math.max(0,Math.min(1,3.8-e)):1,u=Math.min(e*.14,.42);return{offsetX:0,offsetY:a,scale:i,rotateZDeg:0,rotateYDeg:0,opacity:l,dim:u}}var tl=30,Jh=[0,60,90,120,180];function vg(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.28)":"rgba(0, 0, 0, 0.56)"}function Ga({title:e,palette:t,onClose:n,children:r}){return<Qn alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={vg(t)}onTapGesture={n}>
      <At alignment="leading"spacing={14}padding={{horizontal:20,top:16,bottom:26}}frame={{maxWidth:460,alignment:"leading"}}background={t.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Un cornerRadius={28}style="continuous"fill="clear"stroke={{shapeStyle:t.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.25)",radius:24,y:-4}}onTapGesture={()=>{}}>
        <$t frame={{maxWidth:"infinity"}}>
          <Xt/>
          <Un cornerRadius={999}fill={t.border}frame={{width:38,height:4}}/>
          <Xt/>
        </$t>
        <Re font={18}fontWeight="heavy"foregroundStyle={t.fg}>
          {e}
        </Re>
        {r}
      </At>
    </Qn>}function Gh({controller:e,palette:t}){Uo(!e.finished);let n=e.restTimer,r=n.active&&Date.now()>=n.deadlineMs?Math.floor((Date.now()-n.deadlineMs)/1e3):0;return<At alignment="trailing"spacing={0}>
    <Re font={15}fontWeight="semibold"foregroundStyle={t.muted}monospacedDigit={!0}padding={{leading:6,trailing:e.finished?8:2}}>
      {Zi(e.elapsedSeconds)}
    </Re>
    {r>0?<Re font={11}monospacedDigit={!0}foregroundStyle={t.success}>
      {Wo(-r)}
    </Re>:null}
    </At>}function Tg({controller:e,exercises:t,locale:n,palette:r,reduceMotion:o,paused:i,onHide:a,onMinimize:l,onFinished:u}){let[,s]=Pr(0),[d,c]=Pr(null),[f,p]=Pr(null),[m,h]=Pr(null),[y,v]=Pr(e.session?.mood??null),[k,b]=Pr(e.session?.note??""),[T,C]=Pr(!1),[P,w]=Pr(null),D=Da(o),A=!i&&e.restTimer.active&&!e.finished?e.restTimer.deadlineMs:null;if(Sg(()=>{if(A==null)return;let N;function be(Oe){if(!e.restTimer.active||e.restTimer.deadlineMs!==Oe)return;let Ce=Oe-Date.now();if(Ce>0){N=setTimeout(()=>be(Oe),Ce);return}e.tickRest(),s(ve=>ve+1)}return be(A),()=>clearTimeout(N)},[e,A]),!e.session)return<At spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
        <Re foregroundStyle={r.muted}>{g(n,"workoutNoActions")}</Re>
        <Rn title={g(n,"commonCancel")}action={l}buttonStyle="bordered"/>
      </At>;if(d!=null){let N=e.actions[d];return<Sa title={g(n,"workoutReplaceExercise")}exercises={t}locale={n}palette={r}onCancel={()=>c(null)}onPick={be=>{let Oe=Ze(N?.recordMode);p({actionIndex:d,exercise:be,recordMode:Oe,setsText:String(Kt(Oe,N?.targetSets)),repsText:N?.targetReps!=null?String(N.targetReps):"10",weightText:N?.targetWeight!=null?String(N.targetWeight):"",durationText:N?.targetDurationSeconds!=null?String(N.targetDurationSeconds):"",restText:N?.restSeconds!=null?String(N.restSeconds):"",noteText:N?.note??""}),c(null)}}/>}let S=e.getCardViewModels(),x=e.flatIndex,E=S[x]??null,R=e.finished?e.getSummaryCounts():null,W=A!=null&&A>Date.now(),M=e.restTimer.targetFlat,Y=e.actions.map(N=>Kt(N.recordMode,N.targetSets)),U=e.actions.map(N=>Hn(N.exerciseName,n)),I=S.map(N=>({flatIndex:N.flatIndex,exerciseIndex:N.exerciseIndex,setIndex:N.setIndex,exerciseName:U[N.exerciseIndex],status:N.status,isRestingHere:!!(W&&M===N.flatIndex)})),J=e.finished?"done":E?.status??"pending",V=J==="done"?r.success:J==="expected"?r.accent:r.subtle,Se=e.finished?Math.max(1,S.length):E?.setIndex??1,H=e.session.dayNameSnapshot||g(n,"homeInProgress"),_=e.logs.length>0;async function j(){E&&await e.saveNote(E.exerciseIndex,E.setIndex)&&h(null),s(N=>N+1)}async function Le(){if(!E||e.saving)return;if(!(await e.submitSet(E.exerciseIndex,E.setIndex)).ok){s(be=>be+1);return}HapticFeedback.lightImpact(),s(be=>be+1)}async function q(N=!1){if(!T){C(!0),w(null);try{await e.finishWorkout({note:k.trim(),mood:y})&&await u({openPoster:N})}catch(be){w(be instanceof Error?be.message:String(be))}finally{C(!1)}}}function St(N,be,Oe){let Ce=parseFloat(N),ve=Number.isFinite(Ce)?Math.max(0,Ce+be):Math.max(0,be);return String(Oe?Math.round(ve):Math.round(ve*10)/10)}function Nn(N,be,Oe,Ce){return<At alignment="leading"spacing={0}padding={{top:22,horizontal:22,bottom:18}}frame={{width:be,height:Oe,alignment:"topLeading"}}>
        {}
        <$t spacing={8}frame={{maxWidth:"infinity"}}>
          <Rn action={()=>{Ce&&c(N.exerciseIndex)}}disabled={!Ce}buttonStyle="plain"frame={{maxWidth:"infinity",alignment:"leading"}}>
            <Re font={28}fontWeight="heavy"foregroundStyle={r.fg}lineLimit={1}minScaleFactor={.7}>
              {Hn(N.action.exerciseName,n)}
            </Re>
          </Rn>

          <Rn action={()=>{Ce&&(HapticFeedback.selection(),h({kind:"menu"}))}}disabled={!Ce}buttonStyle="plain">
            <Qn frame={{width:32,height:32}}>
              <So systemName="ellipsis"font={20}foregroundStyle={r.muted}/>
            </Qn>
          </Rn>
        </$t>

        {}
        <$t alignment="bottom"spacing={8}padding={{top:10,bottom:22}}>
          <Re font={62}fontWeight="heavy"fontWidth="condensed"fixedSize={!0}lineLimit={1}foregroundStyle={r.fg}monospacedDigit={!0}>
            {String(N.setIndex)}
          </Re>
          <Re font={18}fontWeight="bold"foregroundStyle={r.muted}padding={{bottom:8}}monospacedDigit={!0}>
            {g(n,"workoutSetOfTotal",{total:N.targetSets})}
          </Re>
        </$t>

        {}
        <At spacing={16}frame={{maxWidth:"infinity"}}>
          <Xa label={g(n,"workoutWeight")}unit={g(n,"workoutUnitKg")}value={N.inputs.weightText}editable={Ce}decimal={!0}palette={r}onChange={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{weightText:ve}),s($e=>$e+1)}}onStep={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{weightText:St(N.inputs.weightText,ve*2.5,!1)}),s($e=>$e+1)}}/>

          {N.isFreeRecord?<Xa label={g(n,"workoutElapsed")}unit={g(n,"workoutUnitSeconds")}value={N.inputs.durationText}editable={Ce}decimal={!1}palette={r}onChange={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{durationText:ve}),s($e=>$e+1)}}onStep={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{durationText:St(N.inputs.durationText,ve*15,!0)}),s($e=>$e+1)}}/>:<Xa label={g(n,"homeReps")}unit={g(n,"workoutUnitReps")}value={N.inputs.repsText}editable={Ce}decimal={!1}palette={r}onChange={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{repsText:ve}),s($e=>$e+1)}}onStep={ve=>{e.updateDraft(N.exerciseIndex,N.setIndex,{repsText:St(N.inputs.repsText,ve*1,!0)}),s($e=>$e+1)}}/>}
        </At>

        <Xt/>

        {}
        <Zu noteText={N.inputs.noteText}emptyLabel={g(n,"workoutAddNote")}palette={r}onTap={Ce?()=>{HapticFeedback.selection(),h({kind:"note"})}:void 0}/>

        {Ce&&e.lastError?<Re font={12}foregroundStyle={r.danger}padding={{top:6}}>
            {e.lastError}
          </Re>:null}
      </At>}let Pn=E?.isDone?"edit":"accent",tr=e.saving?g(n,"homeSaving"):E?.isDone?g(n,"workoutUpdateSetAction",{set:E.setIndex}):E?.isFreeRecord?g(n,"workoutCompleteFreeRecord"):E?g(n,"workoutCompleteSetAction",{set:E.setIndex}):"",en=!!(W&&M!=null&&M!==x);return<Yh frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {N=>{let be=N.size.width,Oe=N.size.height,Ce=Math.max(1,Math.min(be,440)-44),ve=Math.max(360,Math.min(420,Oe-220)),$e=Math.max(1,be-36),nr=118+(Oe-48-70-82)/2,Wr=Math.max(0,Math.min(be-40,K.workoutMaxWidth)),Vo=(be-Wr)/2,vo=Math.max(0,Wr-44),rr=or=>Nn(S[or],Ce,ve,!1);return<Vh render={Xn}width={Ce}count={S.length}controller={e}paused={i}edge={a?Math.min(24,be*.06):0}/>;function Xn({motion:or,changeMotion:Mn,dragGesture:ko}){let te=or?.scrub??null,Q=te??ng(x,or?.dx??0,Ce,S.length),Jt=(x-Q)*70,Ir=Math.max(0,Math.min(S.length-1,Math.round(Q))),Pe=or==null,Be=!e.saving;return<Qn alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
            {}
            <Qn frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}ignoresSafeArea={{regions:"container",edges:"vertical"}}allowsHitTesting={!1}>
              <Fu setNumber={Se}status={J}statusColor={V}cardCenterY={nr+N.safeAreaInsets.top}parallaxDx={Jt}palette={r}/>
            </Qn>

            {}
            <At alignment="leading"spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
              {}
              <$t spacing={6}padding={{horizontal:14}}frame={{maxWidth:"infinity",height:48}}>
                <Rn action={()=>{HapticFeedback.selection(),l()}}buttonStyle="plain">
                  <Qn frame={{width:38,height:38}}>
                    <So systemName="chevron.left"font={19}fontWeight="semibold"foregroundStyle={r.fg}/>
                  </Qn>
                </Rn>

                <Re font={K.workoutTitleFontSize}fontWeight="semibold"foregroundStyle={r.fg}lineLimit={1}frame={{maxWidth:"infinity",alignment:"leading"}}>
                  {e.finished?g(n,"workoutSummary"):H}
                </Re>

                {en&&M!=null?<Yu deadlineMs={e.restTimer.deadlineMs}palette={r}onTap={()=>{HapticFeedback.selection(),Mn(null),e.jumpToFlat(M)}}/>:null}

                {!i&&(!en||be>=380)?<Gh controller={e}palette={r}/>:null}
                {a?<Rn action={a}buttonStyle="plain"accessibilityLabel={Z(n,"收起有思","Minimize Yours","Yoursを最小化")}>
                    <Qn frame={{width:36,height:38}}>
                      <So systemName="arrow.down.right.and.arrow.up.left"font={16}foregroundStyle={r.fg}/>
                    </Qn>
                  </Rn>:null}

                {e.finished?null:<Rn action={()=>{HapticFeedback.selection(),h({kind:"earlyFinish"})}}buttonStyle="plain">
                    <Qn frame={{width:38,height:38}}>
                      <So systemName="xmark"font={19}fontWeight="semibold"foregroundStyle={r.fg}/>
                    </Qn>
                  </Rn>}
              </$t>

              {}
              {R?<Ct palette={r}>
                  <$t frame={{maxWidth:"infinity"}}padding={{top:20,bottom:32}}>
                    <Xt/>
                    <At alignment="leading"spacing={0}padding={22}frame={{width:Wr,alignment:"leading"}}background={<Ft palette={r}radius={tl}/>}overlay={<Un cornerRadius={tl}style="continuous"fill="clear"stroke={{shapeStyle:r.success,strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>}>
                      <Re font={26}fontWeight="heavy"foregroundStyle={r.fg}>
                        {g(n,"workoutComplete")}
                      </Re>
                      <Re font={14}foregroundStyle={r.muted}padding={{top:8,bottom:16}}>
                        {g(n,"workoutCompletedMixedSummary",{exercises:e.actions.length,sets:R.doneStandardSets,freeRecords:R.doneFreeRecords})}
                      </Re>

                      <Ri value={y}onChanged={v}onBurst={(O,ke)=>D.trigger(O,ke,240)}barWidth={vo}horizontalOffset={Vo+22}palette={r}locale={n}reduceMotion={o}/>

                      <At padding={{top:12}}frame={{maxWidth:"infinity"}}>
                        <Cr title={g(n,"workoutTrainingNote")}prompt={g(n,"workoutPostNoteHint")}value={k}onChanged={b}font={14}foregroundStyle={r.fg}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Un cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                      </At>

                      {P||e.lastError?<Re font={13}foregroundStyle={r.danger}padding={{top:8}}>
                          {P||e.lastError}
                        </Re>:null}

                      <At spacing={10}padding={{top:18}}frame={{maxWidth:"infinity"}}>
                        {_?<Rn action={async()=>{w(null),await e.undoLastFromCompletion(),s(O=>O+1)}}disabled={e.saving}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                            <$t frame={{maxWidth:"infinity",height:48}}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Un cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                              <Xt/>
                              <Re font={15}fontWeight="bold"foregroundStyle={r.danger}>
                                {g(n,"workoutUndoLastReturnLog")}
                              </Re>
                              <Xt/>
                            </$t>
                          </Rn>:null}

                        <Yo label={T?g(n,"homeSaving"):g(n,"workoutFinishSave")}tone="accent"enabled={!T}palette={r}onPressed={()=>{q(!1)}}/>

                        <Rn action={()=>{q(!0)}}disabled={T}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                          <$t spacing={6}frame={{height:40}}>
                            <Xt/>
                            <So systemName="square.and.arrow.up"font={15}foregroundStyle={r.accent}/>
                            <Re font={15}fontWeight="bold"foregroundStyle={r.accent}>
                              {g(n,"sharePosterCreate")}
                            </Re>
                            <Xt/>
                          </$t>
                        </Rn>
                      </At>
                    </At>
                    <Xt/>
                  </$t>
                </Ct>:<At spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
                  {}
                  <At spacing={0}allowsHitTesting={Be}>
                  <Ju items={I}setsPerExercise={Y}exerciseLabels={U}activeExerciseIndex={S[Ir]?.exerciseIndex??0}viewedFlatIndex={Q}restTimer={W?e.restTimer:null}trackWidth={$e}locale={n}palette={r}reduceMotion={o}dragging={te!=null}onScrubPreview={O=>Mn({scrub:O})}onScrubEnd={O=>{O!=null&&O!==x&&!e.saving&&e.jumpToFlat(O),Mn(null)}}/>
                  </At>

                  {}
                  <Xt/>
                  {E?<Qn alignment="top"padding={{top:52}}frame={{maxWidth:"infinity",height:ve+76}}background="rgba(0, 0, 0, 0.001)"contentShape={{type:"rect",cornerRadius:0}}allowsHitTesting={Be}simultaneousGesture={ko}>
                      {rg(Q,S.length,!Pe).map(({index:O,d:ke,contentOpacity:Rt})=>{let Ln=S[O],Fe=og(ke,Ce,ve),Xe=Be&&Pe&&O===x,Ke=i||o?null:Du(e.restTimer,O,Date.now()),Ht=W&&M===O;return<Qn key={`set-${Ln.exerciseIndex}-${Ln.setIndex}`}offset={{x:Fe.offsetX,y:Fe.offsetY}}scaleEffect={Fe.scale}rotationEffect={o?0:Fe.rotateZDeg}opacity={Fe.opacity}allowsHitTesting={Xe}animation={Pe&&!o?{animation:Animation.spring({response:.32,dampingFraction:.78}),value:Q}:void 0}>
                            <Qu width={Ce}height={ve}radius={tl}status={Ln.status}dimAlpha={Fe.dim}palette={r}>
                              {Rt>0?<Qn frame={{width:Ce,height:ve}}opacity={Rt}>
                                {}
                                {Xe?Nn(Ln,Ce,ve,!0):<Ag render={rr}index={O}/>}

                                {}
                                {Ht?<Gu restTimer={e.restTimer}cardWidth={Ce}cardHeight={ve}palette={r}reduceMotion={o}blurredCardContent={<Ag render={rr}index={O}/>}/>:null}

                                {}
                                {Ht?<At padding={{horizontal:14,bottom:14}}frame={{width:Ce,height:ve}}>
                                    <Xt/>
                                    <Vu deadlineMs={e.restTimer.deadlineMs}locale={n}palette={r}onAdjust={Fr=>{e.adjustRest(Fr),s(rs=>rs+1)}}onSkip={async()=>{await e.skipRest(),s(Fr=>Fr+1)}}/>
                                  </At>:null}

                                {}
                                {Ke!=null?<Ku startMs={Ke}/>:null}
                              </Qn>:void 0}
                            </Qu>
                          </Qn>})}
                    </Qn>:null}
                  <Xt/>

                  {}
                  {E?<At padding={{horizontal:16,top:8,bottom:16}}allowsHitTesting={Pe}frame={{maxWidth:"infinity"}}>
                      <Yo label={tr}tone={Pn}enabled={Be}palette={r}onPressed={()=>{Le()}}/>
                    </At>:null}
                </At>}
            </At>

            {}
            {m?.kind==="menu"&&E?<Ga title={Hn(E.action.exerciseName,n)}palette={r}onClose={()=>h(null)}>
                <At spacing={4}frame={{maxWidth:"infinity"}}>
                  <$t spacing={12}padding={{vertical:12}}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>{h(null),c(E.exerciseIndex)}}>
                    <So systemName="arrow.left.arrow.right"font={18}foregroundStyle={r.fg}/>
                    <Re font={16}fontWeight="semibold"foregroundStyle={r.fg}>
                      {g(n,"workoutReplaceExercise")}
                    </Re>
                  </$t>

                  <$t spacing={12}padding={{vertical:12}}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>h({kind:"rest"})}>
                    <So systemName="timer"font={18}foregroundStyle={r.fg}/>
                    <Re font={16}fontWeight="semibold"foregroundStyle={r.fg}>
                      {g(n,"workoutEditRest")}
                    </Re>
                  </$t>

                  {E.isDone?<Rn action={async()=>{await e.undoSet(E.exerciseIndex,E.setIndex),h(null),s(O=>O+1)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}padding={{top:8}}>
                      <$t frame={{maxWidth:"infinity",height:48}}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Un cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                        <Xt/>
                        <Re font={15}fontWeight="bold"foregroundStyle={r.danger}>
                          {E.isFreeRecord?g(n,"workoutUndoFreeRecord"):g(n,"workoutUndoSet")}
                        </Re>
                        <Xt/>
                      </$t>
                    </Rn>:null}
                </At>
              </Ga>:null}

            {m?.kind==="note"&&E?<Ga title={g(n,"workoutEditNote")}palette={r}onClose={j}>
                {e.lastError?<Re font={13}foregroundStyle={r.danger}>{e.lastError}</Re>:null}
                <Cr title={g(n,"workoutNote")}prompt={g(n,"planNoteHint")}value={E.inputs.noteText}onChanged={O=>{e.updateDraft(E.exerciseIndex,E.setIndex,{noteText:O,noteEdited:!0}),s(ke=>ke+1)}}font={15}foregroundStyle={r.fg}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Un cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                <Yo label={g(n,"commonDone")}tone="accent"enabled={!e.saving}palette={r}onPressed={j}/>
              </Ga>:null}

            {m?.kind==="rest"&&E?<Ga title={g(n,"workoutEditRest")}palette={r}onClose={()=>h(null)}>
                <Cr title={g(n,"workoutRestSeconds")}prompt="90"value={E.inputs.restText}onChanged={O=>{e.updateDraft(E.exerciseIndex,E.setIndex,{restText:O}),s(ke=>ke+1)}}keyboardType="numberPad"font={16}fontWeight="bold"monospacedDigit={!0}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Un cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                <$t spacing={8}frame={{maxWidth:"infinity"}}>
                  {Jh.map(O=>{let ke=E.inputs.restText.trim()===String(O);return<Rn key={O}action={()=>{HapticFeedback.selection(),e.updateDraft(E.exerciseIndex,E.setIndex,{restText:String(O)}),s(Rt=>Rt+1)}}buttonStyle="plain">
                        <Re font={13}fontWeight="bold"foregroundStyle={ke?r.accent:r.fg}padding={{horizontal:12,vertical:7}}background={ke?r.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.18)":r.panel}clipShape={{type:"capsule",style:"continuous"}}overlay={<Un cornerRadius={999}fill="clear"stroke={{shapeStyle:ke?r.accent:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                          {`${O}${g(n,"workoutUnitSeconds")}`}
                        </Re>
                      </Rn>})}
                  <Xt/>
                </$t>
                <Yo label={g(n,"commonDone")}tone="accent"enabled={!0}palette={r}onPressed={()=>h(null)}/>
              </Ga>:null}

            {f?<Ga title={g(n,"workoutReplaceExercise")}palette={r}onClose={()=>{e.saving||p(null)}}>
                <Re font={17}fontWeight="heavy"foregroundStyle={r.fg}>
                  {Hn(f.exercise.chineseName||f.exercise.englishName,n)}
                </Re>

                <Xr options={[{value:"standard",label:g(n,"planRecordModeStandard")},{value:"free",label:g(n,"planRecordModeFree")}]}selected={f.recordMode}onSelect={O=>p({...f,recordMode:O,setsText:String(Kt(O,void 0))})}/>

                <$t spacing={10}frame={{maxWidth:"infinity"}}>
                  <At alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <Re font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {g(n,"homeSets")}
                    </Re>
                    <Cr title={g(n,"homeSets")}prompt="3"value={f.setsText}onChanged={O=>p({...f,setsText:O})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </At>
                  <At alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <Re font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {g(n,"homeWeightKg")}
                    </Re>
                    <Cr title={g(n,"homeWeightKg")}prompt="0"value={f.weightText}onChanged={O=>p({...f,weightText:O})}keyboardType="decimalPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </At>
                </$t>

                <$t spacing={10}frame={{maxWidth:"infinity"}}>
                  <At alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <Re font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {f.recordMode==="free"?g(n,"planDuration"):g(n,"homeReps")}
                    </Re>
                    <Cr title={f.recordMode==="free"?g(n,"planDuration"):g(n,"homeReps")}prompt={f.recordMode==="free"?"0":"10"}value={f.recordMode==="free"?f.durationText:f.repsText}onChanged={O=>f.recordMode==="free"?p({...f,durationText:O}):p({...f,repsText:O})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </At>
                  <At alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <Re font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {g(n,"workoutRestSeconds")}
                    </Re>
                    <Cr title={g(n,"workoutRestSeconds")}prompt="90"value={f.restText}onChanged={O=>p({...f,restText:O})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </At>
                </$t>

                <Cr title={g(n,"workoutNote")}prompt={g(n,"planNoteHint")}value={f.noteText}onChanged={O=>p({...f,noteText:O})}padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>

                {e.lastError?<Re font={13}foregroundStyle={r.danger}>
                    {g(n,"planLocalSaveFailed",{error:e.lastError})}
                  </Re>:null}
                <Yo label={g(n,"commonDone")}tone="accent"enabled={!e.saving}palette={r}onPressed={async()=>{let O=f,ke=Math.max(1,Math.min(20,parseInt(O.setsText.trim(),10)||Kt(O.recordMode,void 0))),Rt=O.repsText.trim()?Math.max(1,Math.min(50,parseInt(O.repsText.trim(),10)||1)):null,Ln=O.weightText.trim()?Math.max(0,Math.min(9999,parseFloat(O.weightText.trim())||0)):null,Fe=O.durationText.trim()?Math.max(0,Math.min(86400,parseInt(O.durationText.trim(),10)||0)):null,Xe=O.restText.trim()?Math.max(0,Math.min(3600,parseInt(O.restText.trim(),10)||0)):null;await e.replaceAction(O.actionIndex,{name:O.exercise.chineseName||O.exercise.englishName,id:O.exercise.id,syncId:O.exercise.syncId,recordMode:O.recordMode,targetSets:ke,targetReps:O.recordMode==="free"?null:Rt,targetWeight:Ln,targetDurationSeconds:O.recordMode==="free"?Fe:null,restSeconds:Xe,note:O.noteText})&&p(null),s(Ht=>Ht+1)}}/>
              </Ga>:null}

            {m?.kind==="earlyFinish"?<Qn frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={vg(r)}onTapGesture={()=>h(null)}>
                <At alignment="leading"spacing={14}padding={22}frame={{maxWidth:380,alignment:"leading"}}background={r.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Un cornerRadius={24}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0,0,0,0.24)",radius:24,y:12}}onTapGesture={()=>{}}>
                  <Re font={19}fontWeight="heavy"foregroundStyle={r.fg}>
                    {g(n,"workoutEndTitle")}
                  </Re>
                  <Re font={14}foregroundStyle={r.muted}>
                    {_?g(n,"workoutEndIncomplete"):g(n,"workoutEndEmpty")}
                  </Re>

                  {_?<At alignment="leading"spacing={12}frame={{maxWidth:"infinity"}}>
                      <Ri value={y}onChanged={v}onBurst={(O,ke)=>D.trigger(O,ke,Oe*.45)}barWidth={Math.min(336,be-84)}horizontalOffset={Math.max(20,(be-Math.min(380,be-32))/2+22)}palette={r}locale={n}reduceMotion={o}/>
                      <Cr title={g(n,"workoutPostNote")}prompt={g(n,"workoutPostNoteHint")}value={k}onChanged={b}font={14}foregroundStyle={r.fg}padding={{horizontal:12,vertical:10}}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}overlay={<Un cornerRadius={12}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                    </At>:null}

                  <$t spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
                    <Xt/>
                    <Rn action={()=>h(null)}buttonStyle="plain">
                      <Re font={15}fontWeight="semibold"foregroundStyle={r.muted}padding={{horizontal:12,vertical:8}}>
                        {g(n,"commonCancel")}
                      </Re>
                    </Rn>
                    <Rn action={()=>{h(null),q(!1)}}buttonStyle="plain">
                      <Re font={15}fontWeight="heavy"foregroundStyle={r.danger}padding={{horizontal:12,vertical:8}}>
                        {g(n,"workoutEnd")}
                      </Re>
                    </Rn>
                  </$t>
                </At>
              </Qn>:null}

            {}
            <Ba controller={D}/>
          </Qn>}}}
    </Yh>}function Ag({render:e,index:t}){return bg(()=>e(t),[e,t])}function Vh({render:e,controller:t,width:n,count:r,paused:o,edge:i}){let[a,l]=Pr(null),u=Xh(null);function s(c){u.current?.dx===c?.dx&&u.current?.scrub===c?.scrub||(u.current=c,l(c))}Sg(()=>{o&&s(null)},[o]);let d=bg(()=>Uh({minDistance:10,coordinateSpace:"global"}).onChanged(({translation:c,startLocation:f})=>{if(o||f.x<i||u.current?.scrub!=null||t.saving)return;let p=Math.round(c.width);!u.current&&Math.abs(c.height)>Math.abs(p)||s({dx:p})}).onEnded(({translation:c,velocity:f,startLocation:p})=>{if(o||p.x<i||u.current?.scrub!=null||!u.current&&Math.abs(c.height)>Math.abs(c.width))return;let m=t.flatIndex,h=tg(m,c.width,f?.width??0,n,r);!t.saving&&h!==m&&(HapticFeedback.selection(),t.jumpToFlat(h)),s(null)}),[t,n,r,o,i]);return e({motion:a,changeMotion:s,dragGesture:d})}var Kh=[`CREATE TABLE IF NOT EXISTS local_routines (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    name TEXT NOT NULL,
    total_weeks INTEGER NOT NULL DEFAULT 4,
    days_per_week INTEGER NOT NULL DEFAULT 4,
    archived INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1)),
    completed_weeks_json TEXT NOT NULL DEFAULT '[]',
    sync_status TEXT NOT NULL DEFAULT 'pending',
    deleted INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0, 1)),
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS local_training_days (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    routine_id INTEGER NOT NULL REFERENCES local_routines (id),
    week INTEGER NOT NULL,
    day INTEGER NOT NULL,
    name TEXT NOT NULL,
    actions_json TEXT NOT NULL DEFAULT '[]',
    sync_status TEXT NOT NULL DEFAULT 'pending',
    updated_at INTEGER NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS local_slots (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    day_id INTEGER NOT NULL REFERENCES local_training_days (id),
    "order" INTEGER NOT NULL,
    sync_status TEXT NOT NULL DEFAULT 'pending'
  )`,`CREATE TABLE IF NOT EXISTS local_slot_entries (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    slot_id INTEGER NOT NULL REFERENCES local_slots (id),
    exercise_name TEXT NOT NULL,
    exercise_id INTEGER NULL,
    target_sets INTEGER NOT NULL DEFAULT 3,
    target_reps INTEGER NULL,
    target_weight REAL NULL,
    record_mode TEXT NOT NULL DEFAULT 'standard',
    sync_status TEXT NOT NULL DEFAULT 'pending'
  )`,`CREATE TABLE IF NOT EXISTS local_workout_sessions (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    routine_id INTEGER NOT NULL REFERENCES local_routines (id),
    day_id INTEGER NULL REFERENCES local_training_days (id),
    routine_name_snapshot TEXT NOT NULL DEFAULT '',
    routine_sync_id_snapshot TEXT NOT NULL DEFAULT '',
    day_name_snapshot TEXT NOT NULL DEFAULT '',
    day_week_snapshot INTEGER NULL,
    day_index_snapshot INTEGER NULL,
    day_sync_id_snapshot TEXT NOT NULL DEFAULT '',
    actions_snapshot_json TEXT NOT NULL DEFAULT '[]',
    actions_customized INTEGER NOT NULL DEFAULT 0 CHECK (actions_customized IN (0, 1)),
    started_at INTEGER NOT NULL,
    ended_at INTEGER NULL,
    note TEXT NOT NULL DEFAULT '',
    mood TEXT NOT NULL DEFAULT '',
    sync_status TEXT NOT NULL DEFAULT 'pending',
    updated_at INTEGER NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS local_workout_logs (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    session_id INTEGER NOT NULL REFERENCES local_workout_sessions (id),
    routine_id INTEGER NOT NULL REFERENCES local_routines (id),
    day_id INTEGER NULL REFERENCES local_training_days (id),
    exercise_name TEXT NOT NULL,
    action_index INTEGER NOT NULL DEFAULT -1,
    set_index INTEGER NOT NULL,
    weight REAL NOT NULL DEFAULT 0,
    reps INTEGER NOT NULL DEFAULT 0,
    rir REAL NULL,
    duration_seconds INTEGER NOT NULL DEFAULT 0,
    actual_weight REAL NULL,
    actual_reps INTEGER NULL,
    actual_duration_seconds INTEGER NULL,
    rest_seconds INTEGER NULL,
    has_actual_values INTEGER NOT NULL DEFAULT 0 CHECK (has_actual_values IN (0, 1)),
    record_mode TEXT NOT NULL DEFAULT 'standard',
    note TEXT NOT NULL DEFAULT '',
    note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1)),
    sync_status TEXT NOT NULL DEFAULT 'pending',
    created_at INTEGER NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS local_workout_set_drafts (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES local_workout_sessions (id),
    action_index INTEGER NOT NULL,
    set_index INTEGER NOT NULL,
    weight_text TEXT NOT NULL DEFAULT '',
    reps_text TEXT NOT NULL DEFAULT '',
    duration_text TEXT NOT NULL DEFAULT '',
    rest_text TEXT NOT NULL DEFAULT '',
    note_text TEXT NOT NULL DEFAULT '',
    note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1)),
    updated_at INTEGER NOT NULL,
    UNIQUE (session_id, action_index, set_index)
  )`,`CREATE TABLE IF NOT EXISTS local_sync_queue (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    event_id TEXT NOT NULL DEFAULT '',
    device_id TEXT NOT NULL DEFAULT '',
    entity_type TEXT NOT NULL,
    entity_id INTEGER NOT NULL,
    entity_sync_id TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL,
    payload TEXT NOT NULL DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'pending',
    server_seq INTEGER NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`],qh=["CREATE INDEX IF NOT EXISTS idx_training_days_routine ON local_training_days (routine_id, week, day)","CREATE INDEX IF NOT EXISTS idx_workout_sessions_started ON local_workout_sessions (started_at)","CREATE INDEX IF NOT EXISTS idx_workout_logs_session ON local_workout_logs (session_id, action_index, set_index)","CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON local_sync_queue (status, id)"],Zh=[`CREATE TABLE IF NOT EXISTS custom_exercises (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    sync_id TEXT NOT NULL DEFAULT '',
    remote_id INTEGER NULL,
    chinese_name TEXT NOT NULL,
    english_name TEXT NOT NULL DEFAULT '',
    body_part TEXT NOT NULL,
    equipment TEXT NOT NULL,
    primary_muscles TEXT NOT NULL,
    description TEXT NOT NULL,
    image_paths_json TEXT NOT NULL DEFAULT '[]',
    is_custom INTEGER NOT NULL DEFAULT 1 CHECK (is_custom IN (0, 1)),
    sync_status TEXT NOT NULL DEFAULT 'pending',
    deleted INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0, 1)),
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,`CREATE TABLE IF NOT EXISTS custom_exercise_images (
    id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    exercise_id INTEGER NOT NULL REFERENCES custom_exercises (id),
    path TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    caption TEXT NULL,
    created_at INTEGER NOT NULL
  )`],_h=["CREATE INDEX IF NOT EXISTS idx_custom_exercises_sync_id ON custom_exercises (sync_id)","CREATE INDEX IF NOT EXISTS idx_custom_exercise_images_ex ON custom_exercise_images (exercise_id, sort_order)"],nl="lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))";async function $h(e,t){return(await e.fetchAll("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",[t])).length>0}async function rl(e,t,n){return(await e.fetchAll(`PRAGMA table_info(${t})`)).some(o=>o.name===n)}async function Me(e,t,n,r){await rl(e,t,n)||await e.execute(`ALTER TABLE ${t} ADD COLUMN ${n} ${r}`)}async function wg(e){let t=await e.schemaVersion();for(let n of Kh)await e.execute(n);t>0&&await ey(e);for(let n of qh)await e.execute(n);t<11&&await e.execute("PRAGMA user_version = 11")}async function ey(e){await Me(e,"local_slot_entries","target_weight","REAL NULL"),await Me(e,"local_slot_entries","record_mode","TEXT NOT NULL DEFAULT 'standard'"),await Me(e,"local_workout_logs","record_mode","TEXT NOT NULL DEFAULT 'standard'"),await Me(e,"local_workout_logs","actual_weight","REAL NULL"),await Me(e,"local_workout_logs","actual_reps","INTEGER NULL"),await Me(e,"local_workout_logs","actual_duration_seconds","INTEGER NULL"),await Me(e,"local_workout_logs","rest_seconds","INTEGER NULL"),await Me(e,"local_workout_logs","has_actual_values","INTEGER NOT NULL DEFAULT 0 CHECK (has_actual_values IN (0, 1))"),await Me(e,"local_workout_sessions","note","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_workout_logs","note","TEXT NOT NULL DEFAULT ''"),await rl(e,"local_workout_logs","note_edited")||(await e.execute("ALTER TABLE local_workout_logs ADD COLUMN note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1))"),await e.execute("UPDATE local_workout_logs SET note_edited = 1 WHERE TRIM(note) <> ''")),await Me(e,"local_workout_sessions","actions_snapshot_json","TEXT NOT NULL DEFAULT '[]'"),await Me(e,"local_workout_sessions","actions_customized","INTEGER NOT NULL DEFAULT 0 CHECK (actions_customized IN (0, 1))"),await Me(e,"local_workout_logs","action_index","INTEGER NOT NULL DEFAULT -1"),await $h(e,"local_workout_set_drafts")&&(await rl(e,"local_workout_set_drafts","note_edited")||(await e.execute("ALTER TABLE local_workout_set_drafts ADD COLUMN note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1))"),await e.execute("UPDATE local_workout_set_drafts SET note_edited = 1 WHERE TRIM(note_text) <> ''"))),await Me(e,"local_workout_sessions","routine_name_snapshot","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_workout_sessions","routine_sync_id_snapshot","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_workout_sessions","day_name_snapshot","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_workout_sessions","day_week_snapshot","INTEGER NULL"),await Me(e,"local_workout_sessions","day_index_snapshot","INTEGER NULL"),await Me(e,"local_workout_sessions","day_sync_id_snapshot","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_routines","archived","INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1))"),await Me(e,"local_routines","completed_weeks_json","TEXT NOT NULL DEFAULT '[]'"),await Me(e,"local_workout_sessions","mood","TEXT NOT NULL DEFAULT ''");for(let t of["local_routines","local_training_days","local_slots","local_slot_entries","local_workout_sessions","local_workout_logs"])await Me(e,t,"sync_id","TEXT NOT NULL DEFAULT ''"),await e.execute(`UPDATE ${t} SET sync_id = ${nl} WHERE sync_id IS NULL OR sync_id = ''`);await Me(e,"local_sync_queue","event_id","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_sync_queue","device_id","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_sync_queue","entity_sync_id","TEXT NOT NULL DEFAULT ''"),await Me(e,"local_sync_queue","server_seq","INTEGER NULL"),await e.execute(`UPDATE local_sync_queue SET event_id = ${nl} WHERE event_id IS NULL OR event_id = ''`),await e.execute("UPDATE local_sync_queue SET device_id = 'legacy-' || lower(hex(randomblob(16))) WHERE device_id IS NULL OR device_id = ''"),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_routines WHERE local_routines.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'routine'
     AND EXISTS (SELECT 1 FROM local_routines WHERE local_routines.id = local_sync_queue.entity_id)`),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_workout_sessions WHERE local_workout_sessions.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'workout_session'
     AND EXISTS (SELECT 1 FROM local_workout_sessions WHERE local_workout_sessions.id = local_sync_queue.entity_id)`),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_workout_logs WHERE local_workout_logs.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'workout_log'
     AND EXISTS (SELECT 1 FROM local_workout_logs WHERE local_workout_logs.id = local_sync_queue.entity_id)`),await e.execute("UPDATE local_sync_queue SET status = 'synced' WHERE entity_sync_id IS NULL OR entity_sync_id = ''")}async function xg(e){let t=await e.schemaVersion();for(let n of Zh)await e.execute(n);await Me(e,"custom_exercises","sync_id","TEXT NOT NULL DEFAULT ''"),await e.execute(`UPDATE custom_exercises SET sync_id = ${nl} WHERE sync_id IS NULL OR sync_id = ''`);for(let n of _h)await e.execute(n);t<2&&await e.execute("PRAGMA user_version = 2")}var Eg="yours-backup",Cg=1,Yn="local_training.sqlite",Dr="custom_exercises.sqlite",Pg="pending-restore.json";function z(e,...t){let n=e.replace(/\/+$/,"");for(let r of t){let o=r.replace(/^\/+|\/+$/g,"");o&&(n=`${n}/${o}`)}return n}async function ty(e,t){return{format:Eg,formatVersion:Cg,createdAt:t,databases:{localTraining:Yn,customExercises:Dr},contains:{trainingPlans:!0,trainingRecords:!0,customExercises:!0,exerciseImages:!0,appSettings:!0,syncSettings:!0,secrets:!1},settingsSchemaVersion:1,syncSchemaVersion:2,files:e}}async function Dg(e,t){let n=[],r=z(t,"manifest.json");if(!await e.exists(r))return{valid:!1,errors:["缺少 manifest.json"],manifest:null,dbFiles:[],imageFiles:[]};let o=null;try{o=JSON.parse(await e.readText(r))}catch{return{valid:!1,errors:["manifest.json 无法解析"],manifest:null,dbFiles:[],imageFiles:[]}}(o.format!==Eg||o.formatVersion!==Cg)&&n.push(`不支持的备份格式或版本: ${o.format} v${o.formatVersion}`);let i=z(t,"databases"),a=await e.exists(i)?await e.listDir(i):[];a.includes(Yn)||n.push(`缺少 ${Yn}`),a.includes(Dr)||n.push(`缺少 ${Dr}`);for(let s of o.files??[]){let d=z(t,s.path);if(!await e.exists(d)){n.push(`清单文件缺失: ${s.path}`);continue}let c=await e.readBytes(d),f=s.bytes??s.length;if(f!=null&&c.length!==f){n.push(`文件大小不匹配: ${s.path}`);continue}s.sha256&&(await e.sha256(c)).toLowerCase()!==s.sha256.toLowerCase()&&n.push(`SHA-256 校验失败: ${s.path}`)}let l=z(t,"images/exercises"),u=await e.exists(l)?await e.listDir(l):[];return{valid:n.length===0,errors:n,manifest:o,dbFiles:a,imageFiles:u}}async function Yi(e){let{fs:t,dataDir:n,tempDir:r,outputZipPath:o,store:i,vacuumSnapshot:a}=e,l=e.protocolVersion??2,u=new Date().toISOString(),s=z(r,`yours-backup-${Date.now()}`),d=z(s,"databases"),c=z(s,"images/exercises"),f=z(s,"settings");await t.mkdir(d),await t.mkdir(c),await t.mkdir(f);let p=[],m=async(w,D)=>{let A=await t.readBytes(D),S=await t.sha256(A);p.push({path:w,bytes:A.length,length:A.length,sha256:S})};for(let w of[Yn,Dr]){let D=z(d,w);if(a)await a(w,D);else{let A=z(n,w);await t.exists(A)&&await t.writeBytes(D,await t.readBytes(A))}await t.exists(D)&&await m(`databases/${w}`,D)}let h=z(n,"images/exercises");if(await t.exists(h))for(let w of await t.listDir(h)){let D=z(h,w),A=z(c,w);await t.writeBytes(A,await t.readBytes(D)),await m(`images/exercises/${w}`,A)}let y=Oc(i),v=JSON.stringify({schemaVersion:1,exportedAt:u,sharedPreferences:{yours_theme_mode:y.themeMode,yours_locale:y.locale,"profile.volumeRange":y.volumeRange,"home.widgets.calendar":y.homeCalendar.showCalendar},extra:y.extra},null,2),k=z(f,"app_settings.json");await t.writeText(k,v),await m("settings/app_settings.json",k);let b=JSON.stringify(Wc(i,u,l),null,2),T=z(f,"sync_settings.json");await t.writeText(T,b),await m("settings/sync_settings.json",T);let C=await ty(p,u);await t.writeText(z(s,"manifest.json"),JSON.stringify(C,null,2)),await t.exists(o)&&await t.remove(o),await t.zip(s,o),await t.remove(s),i.set(F.lastBackupAt,u);let P=u.slice(0,10);return i.set(F.lastBackupDateKey,P),{zipPath:o,fileCount:p.length+1,createdAt:u,manifest:C}}var Bg="local.yours.activeFolder";function Va(e,t){let n=t.get(Bg);return n&&/^restore-\d+$/.test(n)?z(e,n):e}async function Ig(e,t,n,r,o,i){let a=Date.now();for(;await e.exists(z(t,`restore-${a}`));)a++;let l=`restore-${a}`,u=z(t,l);await e.mkdir(u);let s=await ny(e,u,u,r);if(!s.staged)throw new Error(s.errors.join("; "));let d=new Map,c=await ol(e,u,n,{...o,set:(f,p)=>{d.set(f,p)}});if(!c.applied)throw new Error(c.error||"Restore failed");if(await i(u),o.set(Bg,l),Va(t,o)!==u)throw new Error("Unable to activate backup");for(let[f,p]of d)o.set(f,p)}async function ny(e,t,n,r){let o=z(n,`yours-restore-verify-${Date.now()}`);await e.mkdir(o);try{await e.unzip(r,o);let i=await Dg(e,o);if(!i.valid)return{staged:!1,errors:i.errors};let a=z(t,"staged-restore.zip");return await e.writeBytes(a,await e.readBytes(r)),await e.writeText(z(t,Pg),JSON.stringify({stagedZip:a,stagedAt:new Date().toISOString(),backupCreatedAt:i.manifest?.createdAt??null})),{staged:!0,errors:[]}}finally{await e.exists(o)&&await e.remove(o)}}async function ol(e,t,n,r){let o=z(t,Pg);if(!await e.exists(o))return{applied:!1,restoredFiles:0};let i=z(t,"staged-restore.zip");try{let u=JSON.parse(await e.readText(o));u.stagedZip&&(i=u.stagedZip)}catch{}if(!await e.exists(i))return await e.remove(o),{applied:!1,restoredFiles:0,error:"暂存恢复包不存在"};let a=z(n,`yours-restore-apply-${Date.now()}`),l=z(n,`yours-restore-safety-${Date.now()}`);await e.mkdir(a),await e.mkdir(l);try{await e.unzip(i,a);let u=await Dg(e,a);if(!u.valid)return await e.remove(o),{applied:!1,restoredFiles:0,error:u.errors.join("; ")};for(let f of[Yn,Dr])for(let p of["","-wal","-shm"]){let m=z(t,f+p);await e.exists(m)&&await e.writeBytes(z(l,f+p),await e.readBytes(m))}for(let f of[Yn,Dr])for(let p of["","-wal","-shm"]){let m=z(t,f+p);await e.exists(m)&&await e.remove(m)}let s=0;for(let f of u.dbFiles){let p=z(a,"databases",f),m=z(t,f);await e.writeBytes(m,await e.readBytes(p)),s+=1}let d=z(t,"images/exercises");await e.mkdir(d);for(let f of u.imageFiles)await e.writeBytes(z(d,f),await e.readBytes(z(a,"images/exercises",f))),s+=1;let c=z(a,"settings/app_settings.json");if(await e.exists(c)){let f=JSON.parse(await e.readText(c)),p=f.sharedPreferences,m=f.themeMode??p?.yours_theme_mode,h=f.locale??p?.yours_locale,y=f.volumeRange??p?.["profile.volumeRange"]??p?.["flutter.profile.volumeRange"],v=p?.["home.widgets.calendar"]??p?.["flutter.home.widgets.calendar"];if(m&&r.set(F.themeMode,m),h&&r.set(F.locale,h),y&&r.set(F.volumeRange,y),typeof v=="boolean"&&r.set(F.homeShowCalendar,v),f.extra)for(let[k,b]of Object.entries(f.extra))Ws(k)&&r.set(k,b)}return await e.remove(o),await e.remove(i),{applied:!0,restoredFiles:s}}catch(u){for(let s of[Yn,Dr])for(let d of["","-wal","-shm"]){let c=z(l,s+d);await e.exists(c)&&await e.writeBytes(z(t,s+d),await e.readBytes(c))}return{applied:!1,restoredFiles:0,error:u instanceof Error?u.message:String(u)}}finally{await e.exists(a)&&await e.remove(a),await e.exists(l)&&await e.remove(l)}}function Ka(){let e=FileManager.appGroupDocumentsDirectory||FileManager.documentsDirectory,t=z(e,"Yours");return FileManager.existsSync(t)||FileManager.createDirectorySync(t,!0),t}function Ng(){let e=z(FileManager.temporaryDirectory,"Yours");return FileManager.existsSync(e)||FileManager.createDirectorySync(e,!0),e}function il(){return{get(e){return Storage.get(e)},set:(e,t)=>Storage.set(e,t),remove:e=>Storage.remove(e),keys:()=>Storage.keys()}}async function qa(){return await Keychain.get(F.keychainToken)??""}async function Mg(e){let t=e.trim();t&&await Keychain.set(F.keychainToken,t)}async function Lg(){try{Keychain.remove(F.keychainToken)}catch{}}function Za(){try{if(!FileManager.isiCloudEnabled)return{available:!1,state:"signedOut",dirPath:null};let e=FileManager.iCloudDocumentsDirectory;return e?{available:!0,state:"available",dirPath:z(e,"Yours/backups")}:{available:!1,state:"unavailable",dirPath:null}}catch{return{available:!1,state:"unavailable",dirPath:null}}}function Rg(e){let t=Data.fromArrayBuffer(e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength));if(!t)throw new Error("Failed to convert Uint8Array to Data");return t}function ry(e){return e.toUint8Array()??new Uint8Array}function Hg(){return{exists:e=>FileManager.exists(e),readText:e=>FileManager.readAsString(e),writeText:(e,t)=>FileManager.writeAsString(e,t),async readBytes(e){let t=await FileManager.readAsData(e);return ry(t)},async writeBytes(e,t){await FileManager.writeAsData(e,Rg(t))},listDir:e=>FileManager.readDirectory(e),mkdir:e=>FileManager.createDirectory(e,!0),remove:e=>FileManager.remove(e),zip:(e,t)=>FileManager.zip(e,t,!1),unzip:(e,t)=>FileManager.unzip(e,t),async sha256(e){return Crypto.sha256(Rg(e)).toHexString()}}}function Og(){return{exists:e=>FileManager.exists(e),readText:e=>FileManager.readAsString(e),writeText:(e,t)=>FileManager.writeAsString(e,t),listDir:e=>FileManager.readDirectory(e),mkdir:e=>FileManager.createDirectory(e,!0),move:(e,t)=>FileManager.rename(e,t)}}async function al(e){let t=z(e,Yn),n=z(e,Dr),r=SQLite.open(t),o=SQLite.open(n),i=ss(r),a=ss(o);return await wg(i),await xg(a),await Il(i),{trainingDb:i,exerciseDb:a}}var oy=2,iy=300*1e3,ay="/api/yours-sync/status",Wg="/api/yours-sync/events";function $a(){let e=n=>n.trim().replace(/\/+$/,""),t=n=>n.trim()?{Authorization:`Bearer ${n.trim()}`}:{};return{async getStatus(n,r){let o=await fetch(`${e(n)}${ay}`,{method:"GET",headers:{...t(r),Accept:"application/json"}});if(!o.ok)throw new Error(`Status HTTP ${o.status}`);let i=await o.json();return{protocolVersion:Number(i.protocolVersion??2),latestSeq:Number(i.latestSeq??i.cursor??0),hasBackup:!!(i.hasBackup??i.latestBackup??!1)}},async postEvents(n,r,o){let i=await fetch(`${e(n)}${Wg}`,{method:"POST",headers:{...t(r),"Content-Type":"application/json; charset=utf-8",Accept:"application/json"},body:JSON.stringify({schemaVersion:oy,client:"yours",createdAt:new Date().toISOString(),events:o})});if(!i.ok)throw new Error(`Push events HTTP ${i.status}`);try{let a=await i.json();return{acceptedSeq:a.latestSeq??a.serverSeq}}catch{return{}}},async getEvents(n,r,o,i){let a=`${e(n)}${Wg}?after=${o}&limit=${i}`,l=await fetch(a,{method:"GET",headers:{...t(r),Accept:"application/json"}});if(!l.ok)throw new Error(`Pull events HTTP ${l.status}`);let u=await l.json(),s=Array.isArray(u.events)?u.events:[];return{events:s,hasMore:!!(u.hasMore??s.length>=i)}}}}var _a=!1;function Fg(e,t=Date.now()){if(_a)return!1;let n=!!e.get(F.serverEnabled),r=String(e.get(F.serverUrl)??"").trim();if(!n||!r)return!1;let o=e.get(F.serverLastSyncAt);if(!o)return!0;let i=Date.parse(o);return Number.isFinite(i)?t-i>=iy:!0}async function sl(e){if(_a)return{status:"skipped",pushedCount:0,appliedCount:0,cursor:Number(e.store.get(F.serverLastCursor)??0),message:"同步正在进行中"};let t=String(e.store.get(F.serverUrl)??"").trim();if(!t)return{status:"skipped",pushedCount:0,appliedCount:0,cursor:Number(e.store.get(F.serverLastCursor)??0),message:"未配置同步服务器地址"};_a=!0;let n=e.nowMs??(()=>Date.now()),r=Oo(e.store),o=Number(e.store.get(F.serverLastCursor)??0),i=0,a=0;try{let l=await e.getToken(),u=await e.transport.getStatus(t,l);if(!await e.trainingRepo.hasAnyVisibleData()&&u.hasBackup)return{status:"needs_initial_restore",pushedCount:0,appliedCount:0,cursor:o,message:"远端已有快照，请先执行初始恢复"};let d=await e.trainingRepo.listPendingSyncEvents(100),c=new Set;if(d.length>0){let m=d.map(y=>{let v=String(y.entity_sync_id??"");v&&c.add(v);let k={};try{k=JSON.parse(String(y.payload??"{}"))}catch{k={}}return{eventId:String(y.event_id??""),deviceId:String(y.device_id??r),entityType:String(y.entity_type??""),entitySyncId:v,action:String(y.action??"upsert"),payload:k}}),h=await e.transport.postEvents(t,l,m);await e.trainingRepo.markSyncEventsSynced(m.map(y=>y.eventId),h.acceptedSeq??null),i=m.length}e.createSafetyBackup&&await e.createSafetyBackup();let f=!0,p=50;for(;f;){let m=await e.transport.getEvents(t,l,o,p);if(m.events.length===0)break;for(let h of m.events){let y=h.deviceId===r,v=c.has(h.entitySyncId);!y&&!v&&(await sy(h,e.trainingRepo,e.exerciseRepo),a+=1),h.serverSeq>o&&(o=h.serverSeq,e.store.set(F.serverLastCursor,o))}f=m.hasMore}return e.uploadSnapshot&&(i>0||a>0)&&(await e.uploadSnapshot(t,l),e.store.set(F.serverLastBackupAt,new Date(n()).toISOString())),e.store.set(F.serverLastSyncAt,new Date(n()).toISOString()),{status:"synced",pushedCount:i,appliedCount:a,cursor:o,message:`同步完成：上传 ${i}，应用 ${a}`}}catch(l){return{status:"error",pushedCount:i,appliedCount:a,cursor:o,message:l instanceof Error?l.message:String(l)}}finally{_a=!1}}async function sy(e,t,n){let r=e.payload??{},o=String(r.syncId??e.entitySyncId.split(":")[1]??"").trim();if(o){if(e.entityType==="routine"){let i=await t.getRoutineBySyncId(o);if(e.action==="delete"||r.deleted===!0){i&&await t.deleteRoutine(i.id);return}if(i?.deleted)return;await t.saveRoutine({id:i?.id,syncId:o,name:String(r.name??i?.name??"未命名计划"),totalWeeks:Number(r.totalWeeks??i?.totalWeeks??4),daysPerWeek:Number(r.daysPerWeek??i?.daysPerWeek??4),archived:!!(r.archived??i?.archived??!1),completedWeeks:Array.isArray(r.completedWeeks)?r.completedWeeks:i?.completedWeeks??[]});return}if(e.entityType==="custom_exercise"){let i=await n.getBySyncId(o);if(e.action==="delete"||r.deleted===!0){i&&await n.deleteExercise(i.id);return}if(i?.deleted)return;await n.saveExercise({id:i?.id,syncId:o,chineseName:String(r.chineseName??i?.chineseName??""),englishName:String(r.englishName??i?.englishName??""),bodyPart:String(r.bodyPart??i?.bodyPart??"未分类"),equipment:String(r.equipment??i?.equipment??""),primaryMuscles:String(r.primaryMuscles??i?.primaryMuscles??""),description:String(r.description??i?.description??""),isCustom:!0});return}e.entityType==="workout_session"||e.entityType}}function Jo(e){if(!e||typeof e!="object"||Array.isArray(e))throw new Error("需要 JSON 对象");return e}function It(e){return typeof e=="string"?e.trim():""}function er(e,t=1){if(typeof e!="number"||!Number.isSafeInteger(e)||e<t)throw new Error("无效的整数");return e}function zg(e,...t){if(e.format!=null&&!t.includes(It(e.format))||(e.formatVersion??e.schemaVersion??1)!==1)throw new Error("不支持的 Vault 文件格式或版本")}function ll(e){return e.toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u3400-\u9fff]+/g," ").trim()||e.trim()}var Qg=new Map([["barbell bench press","built_in:bench_press"],["deadlift","built_in:deadlift"],["lateral raise","built_in:lateral_raise"],["深蹲","built_in:barbell_squat"],["barbell squat","built_in:barbell_squat"],["squat","built_in:barbell_squat"]]);for(let e of Qr)for(let t of[e.key,e.chineseName,e.englishName,e.japaneseName])t&&Qg.set(ll(t),e.key);function dl(e){return Qg.get(ll(e))??e}function bo(e){return ll(dl(e))}function Ug(e){return{exercise:dl(e.exerciseName),sets:e.targetSets,reps:e.targetReps??8,weight:e.targetWeight??null,restSeconds:e.restSeconds??null,durationSeconds:e.targetDurationSeconds??null,recordMode:e.recordMode==="free"?"free":void 0,note:e.note??""}}function ly(e){let t=Jo(e),n=It(t.exercise??t.name??t.exerciseName);if(!n)throw new Error("缺少动作名称");let r=t.sets??t.targetSets,o=t.reps??t.targetReps,i=t.weight??t.targetWeight,a=t.restSeconds??t.targetRestSeconds,l=t.durationSeconds??t.targetDurationSeconds;if(i!=null&&(typeof i!="number"||!Number.isFinite(i)))throw new Error("无效的重量");return wo({exerciseName:dl(n),recordMode:t.recordMode==="free"?"free":"standard",targetSets:r==null?void 0:Math.min(20,er(r)),targetReps:typeof o=="string"?Number(o.match(/\d+/)?.[0]??8):er(o??8,0),targetWeight:i??null,restSeconds:a==null?null:er(a,0),targetDurationSeconds:l==null?null:er(l,0),note:It(t.note)})}async function Yg(e,t){let n=Jo(e);zg(n,"yours-plan","yours-vault");let r=It(n.name),o=n.weeks==null&&n.format!=="yours-plan",i=It(n.action??"upsert").toLowerCase();if(!r||!["create","update","upsert"].includes(i))throw new Error("计划名称或操作无效");let a=[],l=new Set;function u(b,T){if(!Array.isArray(b))throw new Error("缺少 days");for(let C of b){let P=Jo(C),w=T??er(P.week),D=er(P.day),A=`${w}-${D}`;if(l.has(A)||!Array.isArray(P.actions))throw new Error(`训练日 ${A} 重复或缺少动作列表`);l.add(A),a.push({week:w,day:D,name:It(P.name)||`D${D}`,actions:P.actions.map(ly)})}}if(o)u(n.days);else{if(!Array.isArray(n.weeks)||n.days!=null)throw new Error("计划应包含 weeks[].days[]");for(let b of n.weeks){let T=Jo(b);u(T.days,er(T.week))}}if(!a.length)throw new Error("计划没有训练日");let s=Math.max(...a.map(b=>b.week)),d=Math.max(...a.map(b=>b.day)),c=er(n.totalWeeks??Math.max(o?4:1,s)),f=er(n.daysPerWeek??(o?Math.max(4,d):7));if(c<s||f<d||c>12||f>7)throw new Error("训练日超出计划范围");let p=i==="create"?[]:await t.listRoutines({includeArchived:!0}),m=It(n.syncId),h=It(n.matchName)||r,y=p.filter(b=>o?b.name.trim().toLowerCase()===h.toLowerCase():b.name.trim()===h),v=m?p.find(b=>b.syncId===m):void 0;if(!v&&y.length>1)throw new Error(`同名计划不唯一：${h}`);let k=v??y[0];if(i==="update"&&!k)throw new Error(`找不到要更新的计划：${h}`);return{id:k?.id,syncId:k?.syncId||(i!=="create"&&m?m:void 0),name:r,totalWeeks:c,daysPerWeek:f,days:a,archived:k?.archived??n.archived===!0,completedWeeks:k?.completedWeeks??(Array.isArray(n.completedWeeks)?n.completedWeeks.map(b=>er(b)):[])}}async function Xg(e,t){let n=Jo(e);zg(n,"yours-exercise","yours-custom-exercises","yours-vault");let r=Array.isArray(n.exercises)?n.exercises.map(Jo):[n];if(!r.length)throw new Error("空动作文件");let o=await t.listExercises(),i=r.map(a=>{let l=It(a.chineseName??a.name),u=It(a.action??"upsert").toLowerCase();if(!l||!["upsert","create","update"].includes(u))throw new Error("动作名称或操作无效");let s=It(a.syncId),d=It(a.matchName??a.oldName),c=(d?[d]:[l,It(a.englishName)]).filter(Boolean).map(bo),f=o.filter(h=>[h.chineseName,h.englishName].some(y=>y&&c.includes(bo(y)))),p=s?o.find(h=>h.syncId===s):void 0;if(!p&&f.length>1)throw new Error(`同名动作不唯一：${l}`);let m=p??f[0];if(u==="update"&&!m||u==="create"&&m)throw new Error(`动作冲突：${l}`);return{id:m?.id,syncId:m?.syncId||s||void 0,chineseName:l,englishName:It(a.englishName)||m?.englishName,bodyPart:It(a.category1??a.bodyPart)||m?.bodyPart||"未分类",equipment:It(a.category2??a.equipment)||m?.equipment,primaryMuscles:It(a.primaryMuscles)||m?.primaryMuscles,description:It(a.description)||m?.description,imagePaths:Array.isArray(a.imagePaths)?a.imagePaths.filter(h=>typeof h=="string"):m?.imagePaths,isCustom:m?.isCustom??!0}});for(let a of i)await t.saveExercise(a);return i.length}var dy="yours-vault",es=1;function cy(e){return e.trim().replace(/[\/\\:*?"<>|]+/g,"-").replace(/\s+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")||"item"}async function Jg(e,t,n,r){let o=new Date().toISOString(),i=z(t,"plans"),a=z(t,"logs"),l=z(t,"exercises"),u=z(t,"inbox"),s=z(t,"inbox/imported"),d=z(t,"reports");for(let y of[t,i,a,l,u,s,d])await e.mkdir(y);let c=await n.listRoutines({includeArchived:!0,includeDeleted:!1});for(let y of c){let v=await n.listDaysForRoutine(y.id),k=new Map;for(let C of v)k.has(C.week)||k.set(C.week,[]),k.get(C.week).push(C);let b={format:"yours-plan",formatVersion:es,id:y.id,syncStatus:y.syncStatus,name:y.name,totalWeeks:y.totalWeeks,daysPerWeek:y.daysPerWeek,archived:y.archived,completedWeeks:y.completedWeeks,weeks:Array.from(k,([C,P])=>({week:C,days:P.map(w=>({id:w.id,day:w.day,name:w.name,actions:w.actions.map(Ug)}))}))},T=`${cy(y.name)}-${y.id}.plan.json`;await e.writeText(z(i,T),JSON.stringify(b,null,2))}let f=(await n.listAllSessionsWithLogs()).filter(y=>y.logs.length>0);for(let y of f){let{session:v,logs:k}=y,b=tn(v.startedAt),[T,C]=b.split("-"),P=z(a,T,C);await e.mkdir(P);let w={format:"yours-workout",formatVersion:es,id:v.id,routineId:v.routineId,dayId:v.dayId,routineName:v.routineNameSnapshot,dayName:v.dayNameSnapshot,startedAt:new Date(v.startedAt*1e3).toISOString(),endedAt:v.endedAt?new Date(v.endedAt*1e3).toISOString():null,mood:v.mood||void 0,note:v.note,incomplete:v.note.includes("未完成训练计划"),logs:k.sort((A,S)=>A.createdAt-S.createdAt||A.setIndex-S.setIndex).map(A=>({id:A.id,exercise:A.exerciseName,setIndex:A.setIndex,recordMode:A.recordMode==="free"?"free":void 0,createdAt:new Date(A.createdAt*1e3).toISOString(),rir:A.rir,hasActualValues:A.hasActualValues||void 0,actualWeight:A.actualWeight??void 0,actualReps:A.actualReps??void 0,actualDurationSeconds:A.actualDurationSeconds??void 0,weight:A.weight,reps:A.reps,durationSeconds:A.durationSeconds,restSeconds:A.restSeconds??void 0,note:A.note}))},D=`${b}-session-${v.id}.workout.json`;await e.writeText(z(P,D),JSON.stringify(w,null,2))}let p=await r.listExercises({includeDeleted:!1});await e.writeText(z(l,"custom-exercises.json"),JSON.stringify({format:"yours-custom-exercises",formatVersion:es,exercises:p.map(({syncId:y,createdAt:v,updatedAt:k,...b})=>({...b,createdAt:new Date(v*1e3).toISOString(),updatedAt:new Date(k*1e3).toISOString()}))},null,2));let m=z(u,"README.txt");await e.exists(m)||await e.writeText(m,`将 *.exercise.json 和 *.plan.json 放入此目录，然后在「有思 Yours」中点击导入。
导入顺序：先动作，后计划。成功导入的文件会自动移入 imported/。
`);let h=z(d,"README.txt");return await e.exists(h)||await e.writeText(h,`Yours Vault reports
`),await e.writeText(z(t,"manifest.json"),JSON.stringify({format:dy,formatVersion:es,appName:"Yours",exportedAt:o,contains:{plans:c.length,workouts:f.length,customExercises:p.length,reports:!0},directories:{plans:"plans",logs:"logs",exercises:"exercises",inbox:"inbox",reports:"reports"}},null,2)),{vaultDir:t,planCount:c.length,workoutCount:f.length,exerciseCount:p.length,exportedAt:o}}async function jg(e,t,n,r){let o=z(t,"inbox"),i=z(t,"inbox/imported");await e.mkdir(i);let a={importedPlans:0,importedExercises:0,importedFiles:[],fileResults:[]};if(!await e.exists(o))return a;let l=(await e.listDir(o)).sort(),u=l.filter(f=>f.endsWith(".exercise.json")),s=l.filter(f=>f.endsWith(".plan.json"));for(let f of u){let p=z(o,f);try{a.importedExercises+=await Xg(JSON.parse(await e.readText(p)),r),await e.move(p,z(i,f)),a.importedFiles.push(f),a.fileResults.push({fileName:f,type:"exercise",status:"imported",message:"动作已导入",missingExercises:[]})}catch(m){a.fileResults.push({fileName:f,type:"exercise",status:"failed",message:m instanceof Error?m.message:String(m),missingExercises:[]})}}let d=await r.listExercises(),c=new Set;for(let f of d){c.add(bo(f.chineseName)),f.englishName&&c.add(bo(f.englishName));let p=Qr.find(m=>m.remoteId===f.remoteId);p&&c.add(bo(p.key))}for(let f of s){let p=z(o,f);try{let m=await Yg(JSON.parse(await e.readText(p)),n),h=[...new Set(m.days.flatMap(y=>y.actions.map(v=>v.exerciseName)))].filter(y=>!c.has(bo(y)));if(h.length>0){a.fileResults.push({fileName:f,type:"plan",status:"failed",message:`缺少动作: ${h.join("、")}`,missingExercises:h});continue}await n.saveRoutine(m),a.importedPlans+=1,await e.move(p,z(i,f)),a.importedFiles.push(f),a.fileResults.push({fileName:f,type:"plan",status:"imported",message:"计划已导入",missingExercises:[]})}catch(m){a.fileResults.push({fileName:f,type:"plan",status:"failed",message:m instanceof Error?m.message:String(m),missingExercises:[]})}}return a}var jo="local.yours.workout.v1",Xi="local.yours.restAlerts",Gg="local.yours.writer";function Vg(e,t){let n=Wt();e.set(Gg,n);function r(){return e.get(Gg)===n?!0:(t(),!1)}function o(i){return{...i,async execute(a,l){if(!r())throw new Error("Workout opened in another window");await i.execute(a,l)},async transaction(a){if(!r())throw new Error("Workout opened in another window");await i.transaction(a)}}}return{current:r,guard:o}}function Kg(e,t){let n=e.session;return!n||n.endedAt!=null?null:{sessionId:n.id,syncId:n.syncId,startedAt:n.startedAt,logCount:e.logs.length,viewed:e.flatIndex,expected:e.expectedFlat,visible:t,rest:e.restTimer.active?{...e.restTimer,highlightUntilMs:null}:null}}async function qg(e,t,n){let r=t?n-t.startedAt*1e3:-1;if(t&&Number.isSafeInteger(t.sessionId)&&r>=0&&r<=864e5){let i=await e.getSessionWithLogs(t.sessionId),a=i?.session;if(i&&a&&a.syncId===t.syncId&&a.startedAt===t.startedAt&&a.endedAt==null&&a.actionsSnapshot.length&&i.logs.length===t.logCount)return{data:i,point:t}}let o=await e.findResumableSession();return o?{data:o}:null}function Zg(e,t,n){return!t?.active||t.targetFlat==null||!Number.isInteger(t.targetFlat)||!e.flatSets[t.targetFlat]||e.isSetDoneAt(t.targetFlat)||!e.logs.some(r=>r.id===t.sourceLogId)||!Number.isSafeInteger(t.startedAtMs)||t.startedAtMs>n||t.startedAtMs<e.session.startedAt*1e3||!Number.isInteger(t.plannedSeconds)||t.plannedSeconds<=0||t.plannedSeconds>3600||t.deadlineMs!==t.startedAtMs+t.plannedSeconds*1e3?null:{...t,overtimeTriggered:t.overtimeTriggered||n>=t.deadlineMs,highlightUntilMs:null}}function cl(e){let t=e.restTimer;return e.isActive&&t.active&&!e.finished?`${e.session.syncId}:${t.sourceLogId}:${t.deadlineMs}:${t.targetFlat}`:null}function _g(e,t){let n=e.restTimer.targetFlat;return typeof t=="string"&&t===cl(e)&&n!=null&&!e.isSetDoneAt(n)&&(e.flatIndex===n||e.jumpToFlat(n))}function Br(e,t){return`${e}:${t}`}function Or(e){return e==null||!Number.isFinite(e)?"":(Number.isInteger(e),String(e))}function $g(e){let t=e.trim();if(!t)return null;let n=Number(t);return Number.isFinite(n)?n:null}function ul(e){let t=$g(e);return t==null?null:Math.round(t)}var ts=class{repo;nowMs;onRestOvertimeHaptic;onChange;session=null;actions=[];logs=[];drafts=new Map;flatSets=[];exerciseIndex=0;setIndex=1;finished=!1;saving=!1;lastError=null;expectedFlatState=null;restTimer=Fn();constructor(t){this.repo=t.repo,this.nowMs=t.nowMs??(()=>Date.now()),this.onRestOvertimeHaptic=t.onRestOvertimeHaptic,this.onChange=t.onChange}emit(){this.onChange?.()}load(t,n,r,o){this.session=t,this.actions=t.actionsSnapshot.map(a=>({...a})),this.logs=[...n],this.drafts=new Map;for(let a of r)this.drafts.set(Br(a.actionIndex,a.setIndex),{...a});this.flatSets=el(this.actions),this.restTimer=Fn(),this.lastError=null;let i=Xo(this.flatSets,this.logs,-1);if(this.flatSets.length===0)this.finished=!0,this.expectedFlatState=null,this.exerciseIndex=0,this.setIndex=1;else if(i==null){this.finished=!0,this.expectedFlatState=null;let a=this.flatSets[this.flatSets.length-1];this.exerciseIndex=a.exerciseIndex,this.setIndex=a.setIndex}else{this.finished=!1,this.expectedFlatState=i;let a=this.flatSets[i];if(this.exerciseIndex=a.exerciseIndex,this.setIndex=a.setIndex,o){let l=Zg(this,o.rest,this.nowMs());l&&(this.restTimer=l);let u=l?.targetFlat??o.expected;u!=null&&Number.isInteger(u)&&this.flatSets[u]&&!this.isSetDoneAt(u)&&(this.expectedFlatState=u);let s=Number.isInteger(o.viewed)&&this.flatSets[o.viewed];s&&(this.exerciseIndex=s.exerciseIndex,this.setIndex=s.setIndex)}}this.emit()}clear(){this.session=null,this.actions=[],this.logs=[],this.drafts.clear(),this.flatSets=[],this.exerciseIndex=0,this.setIndex=1,this.finished=!1,this.expectedFlatState=null,this.restTimer=Fn(),this.lastError=null,this.emit()}get flatIndex(){return Ui(this.flatSets,this.exerciseIndex,this.setIndex)}get expectedFlat(){return $u(this.flatSets,this.logs,this.expectedFlatState,this.restTimer.active?this.restTimer.targetFlat:null)}get isActive(){return this.session!=null&&this.session.endedAt==null}get currentAction(){return this.actions[this.exerciseIndex]??null}get savedLogForCurrent(){return this.getSavedLog(this.exerciseIndex,this.setIndex)}getSavedLog(t,n){for(let r=this.logs.length-1;r>=0;r--){let o=this.logs[r];if(o.actionIndex===t&&o.setIndex===n)return o}return null}resolveInputs(t,n,r=this.getSavedLog(t,n)){let o=this.actions[t],i=this.drafts.get(Br(t,n)),a=Ze(o?.recordMode)==="free",l=i!=null?i.weightText:r!=null?Or(r.hasActualValues?r.actualWeight:r.weight):Or(o?.targetWeight),u=i!=null?i.repsText:r!=null?Or(r.hasActualValues?r.actualReps:r.reps):a?"":Or(o?.targetReps),s=i!=null?i.durationText:r!=null?Or(r.hasActualValues?r.actualDurationSeconds:r.durationSeconds):a?Or(o?.targetDurationSeconds??0):"",d=i!=null?i.restText:r?.restSeconds!=null?Or(r.restSeconds):Or(o?.restSeconds),c=i!=null?i.noteText:r!=null?r.note:"",f=i!=null?i.noteEdited:r!=null?r.noteEdited:!1;return{weightText:l,repsText:u,durationText:s,restText:d,noteText:c,noteEdited:f}}getCardViewModels(){let t=this.expectedFlat,n=new Map;for(let r of this.logs)n.set(Br(r.actionIndex,r.setIndex),r);return this.flatSets.map((r,o)=>{let i=this.actions[r.exerciseIndex],a=n.get(Br(r.exerciseIndex,r.setIndex))??null,l=a?"done":o===t?"expected":"pending",u=Ze(i.recordMode)==="free";return{flatIndex:o,exerciseIndex:r.exerciseIndex,setIndex:r.setIndex,targetSets:Kt(i.recordMode,i.targetSets),action:i,status:l,isDone:l==="done",isFreeRecord:u,inputs:this.resolveInputs(r.exerciseIndex,r.setIndex,a),savedLog:a}})}jumpToFlat(t){if(this.flatSets.length===0||t<0||t>=this.flatSets.length)return!1;let n=this.flatSets[t];return this.finished=!1,this.exerciseIndex=n.exerciseIndex,this.setIndex=n.setIndex,this.emit(),!0}draftWrites=Promise.resolve();async flushDrafts(){await this.draftWrites}async saveNote(t,n){if(!this.isActive||this.saving)return!1;this.saving=!0,this.lastError=null,this.emit();try{await this.flushDrafts();let r=this.drafts.get(Br(t,n));if(!r)return!0;let o=this.getSavedLog(t,n);return o&&(r.noteText!==o.note||r.noteEdited!==o.noteEdited)?await this.repo.saveCompletedNote(o,r):await this.repo.upsertSetDraft(r),!0}catch(r){return this.lastError=r instanceof Error?r.message:String(r),!1}finally{this.saving=!1,this.emit()}}async updateDraft(t,n,r){if(!this.session||!this.isActive||this.saving)return;let o=this.resolveInputs(t,n),i={sessionId:this.session.id,actionIndex:t,setIndex:n,weightText:r.weightText!==void 0?r.weightText:o.weightText,repsText:r.repsText!==void 0?r.repsText:o.repsText,durationText:r.durationText!==void 0?r.durationText:o.durationText,restText:r.restText!==void 0?r.restText:o.restText,noteText:r.noteText!==void 0?r.noteText:o.noteText,noteEdited:r.noteEdited!==void 0?r.noteEdited:o.noteEdited,updatedAt:Math.floor(this.nowMs()/1e3)};this.drafts.set(Br(t,n),i),this.emit(),this.draftWrites=this.draftWrites.then(async()=>{this.drafts.get(Br(t,n))===i&&await this.repo.upsertSetDraft(i)}).catch(a=>{this.lastError=a instanceof Error?a.message:String(a),this.emit()}),await this.flushDrafts()}async submitSet(t,n,r){if(!this.session||this.saving)return{ok:!1,isUpdate:!1,targetFlat:null,finishedNow:!1};let o=this.actions[t];if(!o)return{ok:!1,isUpdate:!1,targetFlat:null,finishedNow:!1};let a=this.getSavedLog(t,n)!=null,u={...this.resolveInputs(t,n),...r},s=Ze(o.recordMode),d=$g(u.weightText),c=s==="free"?null:ul(u.repsText),f=s==="free"?ul(u.durationText):null,p=ul(u.restText)??o.restSeconds??null,m=d??0,h=s==="free"?0:c??0,y=s==="free"?f??0:0,v=Ui(this.flatSets,t,n);this.saving=!0,this.lastError=null,this.emit();try{await this.flushDrafts();let k=this.restTimer,b=!a&&k.active&&k.adjusted?this.logs.find(w=>w.id===k.sourceLogId):void 0,T=await this.repo.saveSetLog({sessionId:this.session.id,routineId:this.session.routineId,dayId:this.session.dayId,exerciseName:o.exerciseName,actionIndex:t,setIndex:n,recordMode:s,weight:m,reps:h,durationSeconds:y,actualWeight:d,actualReps:c,actualDurationSeconds:f,restSeconds:p,note:u.noteText,noteEdited:u.noteEdited||u.noteText.trim().length>0},b?{logId:b.id,seconds:k.plannedSeconds}:void 0);b&&(b.restSeconds=k.plannedSeconds);let C=this.logs.findIndex(w=>w.actionIndex===t&&w.setIndex===n);if(C>=0?this.logs[C]=T:this.logs.push(T),this.drafts.delete(Br(t,n)),a)return{ok:!0,isUpdate:!0,targetFlat:null,finishedNow:this.finished};let P=Xo(this.flatSets,this.logs,v);return P==null?(this.finished=!0,this.expectedFlatState=null,this.restTimer=Fn(),{ok:!0,isUpdate:!1,targetFlat:null,finishedNow:!0}):(this.finished=!1,this.expectedFlatState=P,this.exerciseIndex=this.flatSets[P].exerciseIndex,this.setIndex=this.flatSets[P].setIndex,p!=null&&p>0?this.restTimer=Bu(this.nowMs(),p,P,T.id):this.restTimer=Fn(),{ok:!0,isUpdate:!1,targetFlat:P,finishedNow:!1})}catch(k){return this.lastError=k instanceof Error?k.message:String(k),{ok:!1,isUpdate:a,targetFlat:null,finishedNow:!1}}finally{this.saving=!1,this.emit()}}async undoSet(t,n){if(!this.isActive||!this.session||this.saving)return;let r=this.getSavedLog(t,n);if(!r)return;let o={sessionId:this.session.id,actionIndex:t,setIndex:n,...this.resolveInputs(t,n),updatedAt:Math.floor(this.nowMs()/1e3)};this.saving=!0,this.lastError=null,this.emit();try{await this.flushDrafts(),await this.repo.undoSetLog(o),this.drafts.set(Br(t,n),o),this.logs=this.logs.filter(i=>i.id!==r.id),this.finished=!1,this.expectedFlatState=Ui(this.flatSets,t,n),this.exerciseIndex=t,this.setIndex=n,this.restTimer=Fn()}catch(i){this.lastError=i instanceof Error?i.message:String(i)}finally{this.saving=!1,this.emit()}}async undoLastFromCompletion(){if(!this.finished||!this.logs.length)return;let t=this.logs[this.logs.length-1];await this.undoSet(t.actionIndex,t.setIndex)}adjustRest(t){!this.restTimer.active||this.saving||(this.restTimer=Iu(this.restTimer,t,this.nowMs()),this.emit())}async skipRest(){if(!this.restTimer.active||this.saving)return;let{snapshot:t}=Qi(this.restTimer,this.nowMs()),n=this.restTimer.sourceLogId;this.saving=!0,this.lastError=null,this.emit();try{if(n!=null){await this.repo.updateLogRestSeconds(n,t.elapsedSeconds);let r=this.logs.find(o=>o.id===n);r&&(r.restSeconds=t.elapsedSeconds)}this.restTimer=Fn()}catch(r){this.lastError=r instanceof Error?r.message:String(r)}finally{this.saving=!1,this.emit()}}tickRest(t){if(!this.restTimer.active)return;let n=t??this.nowMs(),{nextState:r,snapshot:o}=Qi(this.restTimer,n);this.restTimer=r,o.shouldFireOvertimeHaptic&&this.onRestOvertimeHaptic?.()}async replaceAction(t,n){if(!this.session||!this.isActive||this.finished||this.saving||!n.name.trim())return!1;let r=this.actions[t];if(!r)return!1;let o=n.recordMode!==void 0?Ze(n.recordMode):Ze(r.recordMode),i=n.targetSets!==void 0?Math.max(1,Math.min(20,Math.round(n.targetSets))):Kt(o,r.targetSets),a=this.actions.map((d,c)=>c===t?{...d,exerciseName:n.name.trim(),exerciseId:n.id??null,exerciseSyncId:n.syncId??null,recordMode:o,targetSets:i,targetReps:o==="free"?null:n.targetReps!==void 0?n.targetReps:d.targetReps,targetWeight:n.targetWeight!==void 0?n.targetWeight:d.targetWeight,targetDurationSeconds:o==="free"?n.targetDurationSeconds!==void 0?n.targetDurationSeconds:d.targetDurationSeconds??0:null,restSeconds:n.restSeconds!==void 0?n.restSeconds:d.restSeconds,note:n.note!==void 0?n.note:d.note}:d),l=this.session;this.saving=!0,this.lastError=null,this.emit();try{await this.flushDrafts(),await this.repo.updateSessionActionsSnapshot(l.id,a,t)}catch(d){return this.lastError=d instanceof Error?d.message:String(d),this.saving=!1,this.emit(),!1}if(this.saving=!1,this.session!==l)return!1;let u=this.restTimer,s=u.active&&u.targetFlat!=null?this.flatSets[u.targetFlat]:null;this.actions=a,this.session={...this.session,actionsSnapshot:a,actionsCustomized:!0};for(let d of this.drafts.keys())d.startsWith(`${t}:`)&&this.drafts.delete(d);if(this.flatSets=el(this.actions),this.exerciseIndex===t&&this.setIndex>i&&(this.setIndex=i),this.expectedFlatState=Xo(this.flatSets,this.logs,this.flatIndex-1),s){let d=s.exerciseIndex===t?Math.min(s.setIndex,i):s.setIndex,c=Ui(this.flatSets,s.exerciseIndex,d),f=Xo(this.flatSets,this.logs,c-1);this.restTimer=f==null?Fn():{...u,targetFlat:f}}return this.emit(),!0}async finishWorkout(t={}){let n=this.session;if(!n||!this.isActive||this.saving)return!1;this.saving=!0,this.emit();try{await this.flushDrafts();let r=[];for(let i of this.drafts.values()){if(!i.noteEdited||i.sessionId!==n.id)continue;let a=this.getSavedLog(i.actionIndex,i.setIndex);a&&(!a.noteEdited||i.noteText!==a.note)&&r.push({log:a,draft:i})}let o=Math.floor(this.nowMs()/1e3);return await this.repo.finishSession(n.id,{...t,endedAt:o},r),this.session={...n,endedAt:o,note:t.note??n.note,mood:t.mood!==void 0?t.mood:n.mood},this.restTimer=Fn(),this.finished=!0,!0}finally{this.saving=!1,this.emit()}}get elapsedSeconds(){let t=Math.floor(this.nowMs()/1e3),n=this.session?.startedAt??t,r=this.session?.endedAt??t;return Math.max(0,r-n)}getSummaryCounts(){let t=0;for(let i of this.flatSets)Ze(this.actions[i.exerciseIndex].recordMode)!=="free"&&(t+=1);let n=0,r=0,o=0;for(let i of this.logs)Ze(i.recordMode)==="free"?r+=1:(n+=1,o+=(i.weight||0)*(i.reps||0));return{doneStandardSets:n,totalStandardSets:t,doneFreeRecords:r,totalVolume:o,totalElapsedSeconds:this.elapsedSeconds}}isSetDoneAt(t){return Ja(this.flatSets,this.logs,t)}};import{AppEvents as tf,Notification as gl,Script as Ji}from"scripting";function ef(e,t,n,r){let o,i=Promise.resolve(),a=0;return l=>{let u=l?.key??null;if(o===u)return i;o=u;let s=++a,d=()=>s===a&&n();return i=i.then(async()=>{if(!d())return;let[c,f]=await Promise.all([e.getAllPendingsOfCurrentScript(),e.getAllDeliveredsOfCurrentScript()]);if(!d())return;let p=!1,m=[];for(let v of c){let k=v.content.userInfo?.yoursRest;typeof k=="string"&&(k===u&&!p?p=!0:m.push(v.identifier))}let h=f.filter(({request:v})=>typeof v.content.userInfo?.yoursRest=="string").map(({request:v})=>v.identifier);if(m.length&&await e.removePendings(m),h.length&&d()&&await e.removeDelivereds(h),!d()||!l||p)return;let y=(l.deadline-Date.now())/1e3;if(y>0&&!await t(l,y))throw new Error("Reminder unavailable")}).catch(()=>{d()&&(o=void 0,r())}),i}}var Go=Ji.supportsMinimization?.()??!1,nf=gl.current?.request.content.userInfo?.yoursRest;function rf(e,t){let n=!0,r=Vg(e,()=>{n&&t.stale()}),o=()=>n&&r.current(),i,a=nf;nf=void 0;let l=!0,u=Go&&Ji.isMinimized(),s=!1,d=e.get(Xi)===!0,c,f=d,p=ef(gl,(T,C)=>gl.schedule({title:T.title,body:T.body,userInfo:{yoursRest:T.key},trigger:new TimeIntervalNotificationTrigger({timeInterval:C,repeats:!1})}),o,t.alertFailed);function m(){if(!i||!o())return;let T=Kg(i,s),C=JSON.stringify(T);if(C===c||(T?e.set(jo,T):e.remove(jo),c=C,!f))return;let P=d&&cl(i),w=i.restTimer,D=w.targetFlat!=null?i.flatSets[w.targetFlat]:null;if(!P||!D||w.deadlineMs<=Date.now()){p(null);return}let A=i.actions[D.exerciseIndex],S=`${D.setIndex}/${A.targetSets}`;p({key:P,deadline:w.deadlineMs,title:Z(t.locale(),"休息结束，继续训练","Rest over · Resume workout","休憩終了・トレーニング再開"),body:`${A.exerciseName} · ${Z(t.locale(),`第 ${S} 组`,`Set ${S}`,`${S} セット`)}`})}function h(T){s=T,t.present(T),m()}function y(){if(!o())return;let T=u||!l;if(!T&&i){let C=i.restTimer;C.active&&Date.now()>=C.deadlineMs&&(C.overtimeTriggered=!0),d&&_g(i,a)&&h(!0),a=void 0}t.pause(T),m()}let v=Go?Ji.onMinimize(()=>{u=!0,y()}):void 0,k=Ji.onResume(T=>{u=Go&&!T.resumeFromMinimized&&Ji.isMinimized(),a=T.notificationInfo?.request.content.userInfo?.yoursRest??a,y()});function b(T){l=T==="active",y()}return tf.scenePhase.addListener(b),{current:o,guard:r.guard,save:m,show:h,visible:()=>l&&!u&&o(),bind(T,C){i=T,s=C,t.present(C),y()},setAlerts(T){o()&&(f=!0,d=T,e.set(Xi,T),c=void 0,m())},async reset(){o()&&(i=void 0,e.remove(jo),f&&await p(null))},dispose(){n=!1,v?.(),k(),tf.scenePhase.removeListener(b)}}}function By(){return{firstWorkoutDayKey:null,totalWorkoutDays:0,volumeByRange:{day:0,week:0,month:0,year:0}}}function Iy({controller:e,locale:t,palette:n,isLandscapeTablet:r,onOpen:o}){let i=e.restTimer.active?Qi(e.restTimer,Date.now()).snapshot:null,a=!!(i?.active&&!e.finished),l=!!(a&&i?.isOvertime),u=l?n.success:n.accent,s=l?g(t,"workoutRestBubbleOver"):a&&i?g(t,"workoutRestBubble",{time:Wo(i.remainingSeconds)}):Zi(e.elapsedSeconds);return Uo(!l),<Sl frame={{maxWidth:"infinity"}}padding={{trailing:18,bottom:r?18:88}}>
      <Ey/>
      <Al action={o}buttonStyle="plain">
        <Sl spacing={7}padding={{horizontal:14,vertical:10}}background={<Ft palette={n}radius={22}tint={u}/>}>
          <Ay systemName={l?"bolt.fill":"timer"}font={16}foregroundStyle="#FFFFFF"/>
          <Vi font={jn.body}fontWeight="black"foregroundStyle="#FFFFFF"monospacedDigit={!0}>
            {s}
          </Vi>
        </Sl>
      </Al>
    </Sl>}function Ry({wide:e,width:t}){let[n,r]=Ie(()=>Va(Ka(),il()));return<Ny key={n}dataDir={n}isLandscapeTablet={e}width={t}reload={r}/>}function Ny({isLandscapeTablet:e,width:t,dataDir:n,reload:r}){let o=ns(()=>il(),[]),i=ns(()=>Hg(),[]),a=ns(()=>Og(),[]),l=vf.useDismiss(),u=ns(()=>Ng(),[]),[s,d]=Ie(!1),[c,f]=Ie(null),p=Dy("home"),[m,h]=Ie(!1),[y,v]=Ie(!1),[k,b]=Ie(()=>o.get(Xi)===!0),[T,C]=Ie(!1),P=bf(!1),[w,D]=Ie(()=>o.get(F.themeMode)??"system"),[A,S]=Ie(()=>o.get(F.locale)??"system"),[x,E]=Ie(()=>!!(o.get(F.reduceMotion)??!1)),[R,W]=Ie(()=>o.get(F.homeShowCalendar)??!0),[M,Y]=Ie(()=>o.get(F.volumeRange)??"week"),[U,I]=Ie(()=>tn(Ne())),[J,V]=Ie(!1),[Se,H]=Ie([]),[_,j]=Ie([]),[Le,q]=Ie(0),[St,Nn]=Ie(()=>By()),[Pn,tr]=Ie(0),[en,N]=Ie(null),[be,Oe]=Ie(null),[Ce,ve]=Ie(null),[$e,nr]=Ie(null),[Wr,Vo]=Ie(""),[vo,rr]=Ie(null),[,Xn]=Ie(0),[,or]=Ie(0),[Mn,ko]=Ie(null),te=of.systemLanguage,Q=ta(A,te),Jt=bf(Q);Jt.current=Q;let Ir=of.colorScheme==="dark",Pe=jl(w,Ir);async function Be(B,L){let[ee,et,Ot]=await Promise.all([B.listRoutines({includeArchived:!0}),L.listExercises(),B.countPendingSyncEvents()]);return H(ee),j(et),q(Ko=>Ko+1),tr(Ot),Ot}Sf(()=>{let B=!0,L=rf(o,{locale:()=>Jt.current,present:h,pause:v,stale:()=>f(Z(Jt.current,"已在另一个窗口打开有思，请在那里继续。","Continue in the newer Yours window.","新しいウインドウで続けてください。")),alertFailed:()=>C(!0)});return(async()=>{try{let ee=await ol(i,n,u,o);if(ee.error)throw new Error(ee.error);ee.applied&&(await L.reset(),D(o.get(F.themeMode)??w),S(o.get(F.locale)??A),Y(o.get(F.volumeRange)??M),W(o.get(F.homeShowCalendar)??R),E(o.get(F.reduceMotion)??x));let{trainingDb:et,exerciseDb:Ot}=await al(n),Ko=Oo(o);if(!L.current())return;let zr=new ei(L.guard(et),()=>Ko),qo=new _o(Ot);await qo.seedIfEmpty(Qr);let is=new ts({repo:zr,onRestOvertimeHaptic:()=>{L.visible()&&(HapticFeedback.heavyImpact(),setTimeout(()=>{L.visible()&&HapticFeedback.heavyImpact()},120))},onChange:()=>{B&&(L.save(),or(ar=>ar+1))}}),Ki=await qg(zr,o.get(jo),Date.now());if(!L.current())return;if(Ki){let{session:ar,logs:as,drafts:El}=Ki.data;is.load(ar,as,El,Ki.point)}L.bind(is,Ki?.point?.visible===!0);let xl=async(ar,as)=>{await(ar===Yn?et:Ot).execute("VACUUM INTO ?",[as])};ko({trainingRepo:zr,exerciseRepo:qo,controller:is,lifecycle:L,vacuumSnapshot:xl});let xf=await Be(zr,qo);d(!0);let Ef=tn(Ne());if(Fc(o,Ef,xf>0)){let ar=z(n,"yours-daily-backup.zip");Yi({fs:i,dataDir:n,tempDir:u,outputZipPath:ar,store:o,vacuumSnapshot:xl}).catch(()=>{})}Fg(o)&&sl({store:o,trainingRepo:zr,exerciseRepo:qo,transport:$a(),getToken:qa}).then(async ar=>{B&&ar.appliedCount>0&&await Be(zr,qo)})}catch(ee){B&&f(ee instanceof Error?ee.message:String(ee))}})(),()=>{B=!1,L.dispose()}},[]);let[O,ke]=Ie(""),[Rt,Ln]=Ie(-1);if(Sf(()=>{if(!Mn||p.value!=="profile"||Rt===Le)return;let B=!0;return ke(""),Mn.trainingRepo.getProfileSummary(Ne()).then(L=>{B&&(Nn(L),Ln(Le))}).catch(L=>{B&&ke(String(L))}),()=>{B=!1}},[Mn,p.value,Le,Rt]),c)return<Gi spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Pe.bg}>
        <Vi font="headline"foregroundStyle={Pe.danger}>
          {Z(Q,"启动失败","Failed to launch","起動に失敗しました")}
        </Vi>
        <Vi font="caption"foregroundStyle={Pe.muted}>
          {c}
        </Vi>
        <Al title={Z(Q,"退出","Exit","終了")}action={()=>l()}buttonStyle="bordered"/>
      </Gi>;if(!s||!Mn)return<Gi spacing={12}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Pe.bg}>
        <Yr size={64}palette={Pe}/>
        <Vi font={jn.cardTitle}fontWeight="heavy"foregroundStyle={Pe.fg}>
          {g(Q,"appName")}
        </Vi>
        <Vi font={jn.bodyMuted}foregroundStyle={Pe.muted}>
          {Z(Q,"正在加载本地数据…","Loading local data…","ローカルデータを読み込み中…")}
        </Vi>
      </Gi>;let{trainingRepo:Fe,exerciseRepo:Xe,controller:Ke,lifecycle:Ht,vacuumSnapshot:Fr}=Mn,rs=Ke.isActive?(()=>{let B=Ke.getSummaryCounts();return{dayName:Ke.session?.dayNameSnapshot||Z(Q,"训练中","In Progress","トレーニング中"),doneSets:B.doneStandardSets+B.doneFreeRecords,totalSets:Ke.flatSets.length}})():null,bl=Za();function vl(B){let L=B.replace(/\\/g,"/"),ee=L.lastIndexOf("/");return ee>=0?L.slice(ee+1):L}function kl(B){try{let ee=FileManager.statSync(B).modificationDate;return ee instanceof Date?ee.getTime():typeof ee=="number"?ee:null}catch{return null}}async function Tl(){let B=o.get(F.vaultBookmarkId);if(!B){let L=await DocumentPicker.pickDirectoryBookmark();if(!L)return null;o.set(F.vaultBookmarkId,L.bookmarkName),o.set(F.vaultDisplayName,L.bookmarkName||L.path),B=L.bookmarkName,Xn(ee=>ee+1)}return FileManager.bookmarkedPath(B)??null}let ir={lastBackupAt:o.get(F.lastBackupAt)??null,lastICloudExportedAt:o.get(F.lastICloudExportedAt)??null,lastVaultExportedAt:o.get(F.lastVaultExportedAt)??null,iCloudStatus:bl,pendingSyncCount:Pn,serverUrl:o.get(F.serverUrl)??"",serverLatestBackupAt:o.get(F.serverLastBackupAt)??null,serverStatusError:vo,async onBackupAndShare(){let B=z(n,`yours-backup-${Date.now()}.zip`);return await Yi({fs:i,dataDir:n,tempDir:u,outputZipPath:B,vacuumSnapshot:Fr,store:o}),o.set(F.lastBackupAt,new Date().toISOString()),Xn(L=>L+1),await ShareSheet.present([B]),{message:g(Q,"profileBackupCreated",{name:vl(B)}),tone:"success"}},async onExportBackupToICloud(){let B=Za();if(!B.available||!B.dirPath)return{message:B.state==="signedOut"?g(Q,"profileICloudSignedOut"):g(Q,"profileICloudContainerUnavailable"),tone:"muted"};await FileManager.createDirectory(B.dirPath,!0);let L=`yours-backup-${Date.now()}.zip`,ee=z(B.dirPath,L);await Yi({fs:i,dataDir:n,tempDir:u,outputZipPath:ee,vacuumSnapshot:Fr,store:o});let et=new Date().toISOString();return o.set(F.lastBackupAt,et),o.set(F.lastICloudExportedAt,et),Xn(Ot=>Ot+1),{message:g(Q,"profileBackupExportedICloud",{name:L}),tone:"success"}},async onPickBackupFile(){let B=await DocumentPicker.pickFiles({types:["public.zip-archive"]});if(!B||B.length===0)return null;let L=B[0];return{path:L,name:vl(L),modifiedAtMs:kl(L),fromICloud:!1}},async onPickICloudBackup(){let B=Za();return!B.available||!B.dirPath||!FileManager.existsSync(B.dirPath)?null:(await FileManager.readDirectory(B.dirPath)).filter(et=>et.toLowerCase().endsWith(".zip")).map(et=>{let Ot=z(B.dirPath,et);return{path:Ot,name:et,modifiedAtMs:kl(Ot),fromICloud:!0}}).sort((et,Ot)=>(Ot.modifiedAtMs??0)-(et.modifiedAtMs??0))[0]??null},async onRestoreBackupFile(B){let L=`yours-safety-${Date.now()}.zip`,ee=z(n,L);return await Yi({fs:i,dataDir:n,tempDir:u,outputZipPath:ee,vacuumSnapshot:Fr,store:o}),await Ig(i,Ka(),u,B.path,o,async et=>{let{trainingDb:Ot,exerciseDb:Ko}=await al(et);await new ei(Ot,()=>Oo(o)).getDailyRecords(0,Ne()+86400),await new _o(Ko).listExercises()}),await Ht.reset(),{safetyBackupName:L}},async onExportVault(){let B=await Tl();if(!B)return{message:g(Q,"profileVaultExportFailed",{error:Z(Q,"未选择目录","No folder selected","フォルダ未選択")}),tone:"muted"};let L=await Jg(a,B,Fe,Xe);return o.set(F.lastVaultExportedAt,new Date().toISOString()),Xn(ee=>ee+1),{message:g(Q,"profileVaultExportSummary",{plans:L.planCount,workouts:L.workoutCount,exercises:L.exerciseCount}),tone:"success"}},async onImportVaultInbox(){let B=await Tl();if(!B)return{message:g(Q,"profileVaultImportFailed",{error:Z(Q,"未选择目录","No folder selected","フォルダ未選択")}),tone:"muted"};let L=await jg(a,B,Fe,Xe);await Be(Fe,Xe);let ee=L.fileResults.filter(Ot=>Ot.status==="failed").length;if(L.importedPlans===0&&L.importedExercises===0&&ee===0)return{message:g(Q,"profileVaultImportNoFiles",{sources:"inbox/"}),tone:"muted"};let et=ee>0?g(Q,"profileSkippedFiles",{count:ee}):"";return{message:g(Q,"profileVaultImportSummary",{plans:L.importedPlans,exercises:L.importedExercises,skipped:et}),tone:ee>0&&L.importedPlans===0&&L.importedExercises===0?"danger":"success"}},async onTestServerConnection(B){try{let L=await $a().getStatus(B.baseUrl,B.apiToken);return rr(null),{available:!0,eventCount:L.latestSeq,protocolVersion:L.protocolVersion,latestBackupAt:null}}catch(L){return{available:!1,eventCount:0,errorMessage:L instanceof Error?L.message:String(L)}}},async onCopyServerDiagnostics(B){let L=["Yours server sync diagnostics",`generatedAt: ${new Date().toISOString()}`,`baseUrl: ${B.baseUrl||"(empty)"}`,`hasToken: ${!!B.apiToken.trim()}`,`pendingSyncCount: ${Pn}`,`lastSyncAt: ${o.get(F.serverLastSyncAt)??"(none)"}`];await Pasteboard.setString(L.join(`
`))},async onSaveServerSettings(B,L){let ee=B.baseUrl.trim();o.set(F.serverUrl,ee),o.set(F.serverEnabled,ee.length>0),ee?(B.apiToken.trim()&&await Mg(B.apiToken),L?.available&&rr(null)):(await Lg(),o.remove(F.serverLastBackupAt),rr(null)),Xn(et=>et+1)},async onSyncServer(){let B=await sl({store:o,trainingRepo:Fe,exerciseRepo:Xe,transport:$a(),getToken:qa});return await Be(Fe,Xe),Xn(L=>L+1),{message:B.message,tone:B.status==="synced"?"success":B.status==="skipped"?"muted":"danger"}}},wl=m&&Ke.isActive,os=[{key:"home",title:g(Q,"tabHome")},{key:"plan",title:g(Q,"tabPlan")},{key:"exercises",title:g(Q,"tabExercises")},{key:"profile",title:g(Q,"tabProfile")}],Tf={home:<Dc dataRevision={Le}selectedDateKey={U}onSelectDate={I}openPosterRequested={J}onOpenPosterRequestHandled={()=>V(!1)}activeSessionSummary={rs}showCalendar={R}onToggleShowCalendar={B=>{W(B),o.set(F.homeShowCalendar,B)}}repo={Fe}locale={Q}palette={Pe}weatherPaused={y||x||p.value!=="home"||!!(en||$e)}onOpenActiveWorkout={()=>Ht.show(!0)}onDataChanged={async()=>{await Be(Fe,Xe)}}/>,plan:<Lc routines={Se}repo={Fe}exercises={_}locale={Q}palette={Pe}onStartDay={async(B,L)=>{if(!(P.current||Ke.saving||!Ht.current())){if(Ke.isActive&&Ke.session?.dayId===L){Ht.show(!0);return}P.current=!0;try{await Ke.flushDrafts();let ee=await Fe.startSessionFromDay(B,L);if(!Ht.current())return;Ke.load(ee,[],[]),Ht.show(!0)}finally{P.current=!1}}}}onChanged={async()=>{await Be(Fe,Xe)}}/>,exercises:<Td exercises={_}repo={Xe}locale={Q}palette={Pe}dataImagesDir={z(n,"images/exercises")}lastSavedEvent={be}deletingExerciseId={Ce}onOpenSheet={N}onChanged={async()=>{await Be(Fe,Xe)}}/>,profile:O?<Al title={`${O} ↻`}action={()=>q(B=>B+1)}/>:<Zc onExit={async()=>{await Ke.flushDrafts(),l()}}alerts={k}alertFailed={T}onAlerts={B=>{C(!1),b(B),Ht.setAlerts(B)}}summary={St}volumeRange={M}onChangeVolumeRange={B=>{Y(B),o.set(F.volumeRange,B)}}themeMode={w}onChangeThemeMode={B=>{D(B),o.set(F.themeMode,B)}}localeSetting={A}locale={Q}onChangeLocale={B=>{S(B),o.set(F.locale,B)}}reduceMotion={x}onChangeReduceMotion={B=>{E(B),o.set(F.reduceMotion,B)}}dataActions={ir}palette={Pe}onOpenSheet={B=>{if(B==="serverSettings"){qa().then(L=>{Vo(L),nr("serverSettings")});return}nr(B)}}/>},wf=wl?<Tg controller={Ke}exercises={_}locale={Q}palette={Pe}reduceMotion={x}paused={y}onHide={Go?async()=>{await Ke.flushDrafts(),Ht.visible()&&await kf.minimize()}:void 0}onMinimize={()=>Ht.show(!1)}onFinished={async B=>{Ke.clear(),Ht.show(!1),await Be(Fe,Xe),B?.openPoster&&(I(tn(Ne())),V(!0)),p.setValue("home")}}/>:<Sl spacing={0}>
      {e?<_l tabs={os}selected={p.value}onSelect={B=>{p.value!==B&&p.setValue(B)}}palette={Pe}reduceMotion={x}/>:null}
      <Gi spacing={0}>
        <Py selection={p}tabViewStyle="tabBarOnly"tabBarMinimizeBehavior="never"tint={Pe.accent}>
          {os.map(({key:B,title:L})=><Cy key={B}value={B}label={<Sy title={L}icon={<Aa tabKey={B}/>}/>}>
              <Af toolbarVisibility={{visibility:"hidden",bars:["tabBar"]}}>
                <Gi frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Pe.bg}ignoresSafeArea={{regions:"container",edges:"all"}}allowsHitTesting={!1}/>
                {Tf[B]}
              </Af>
            </Cy>)}
        </Py>
        {e?null:<Zl availableWidth={t}tabs={os}selected={p.value}palette={Pe}reduceMotion={x}onSelect={B=>{p.value!==B&&p.setValue(B)}}/>}
      </Gi>
    </Sl>;return<Af alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Pe.bg}preferredColorScheme={w==="system"?void 0:w}>
        <Gi frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Pe.bg}ignoresSafeArea={{regions:"container",edges:"all"}}/>
        {wf}

        {}
        {!y&&!wl&&Ke.isActive?<Iy controller={Ke}locale={Q}palette={Pe}isLandscapeTablet={e}onOpen={()=>Ht.show(!0)}/>:null}

        {}
        {en?<Ed exercise={en.exercise}initialName={en.initialName}repo={Xe}dataImagesDir={z(n,"images/exercises")}locale={Q}palette={Pe}isLandscapeTablet={e}onDismiss={()=>N(null)}onSaved={async B=>{N(null),await Be(Fe,Xe),Oe({id:B.id,bodyPart:B.bodyPart.trim(),token:Date.now()})}}onDelete={async B=>{N(null),x||(ve(B.id),await new Promise(L=>setTimeout(()=>L(),320))),await Xe.deleteExercise(B.id),ve(null),await Be(Fe,Xe)}}/>:null}

        {}
        {$e==="about"?<Eu locale={Q}palette={Pe}isLandscapeTablet={e}onDismiss={()=>nr(null)}/>:$e==="restore"?<Cu iCloudStatus={bl}latestICloudExportedAt={ir.lastICloudExportedAt}locale={Q}palette={Pe}isLandscapeTablet={e}onPickFile={ir.onPickBackupFile}onPickICloud={ir.onPickICloudBackup}onRestoreFile={ir.onRestoreBackupFile}onDismiss={()=>{let B=Va(Ka(),o);B!==n?r(B):nr(null)}}/>:$e==="serverSettings"?<Pu initialUrl={ir.serverUrl}initialToken={Wr}locale={Q}palette={Pe}isLandscapeTablet={e}onTestConnection={ir.onTestServerConnection}onCopyDiagnostics={ir.onCopyServerDiagnostics}onSave={ir.onSaveServerSettings}onDismiss={()=>nr(null)}/>:null}
      </Af>}(async()=>{try{await vf.present({element:<Ty>
          {({size:e})=><Ry width={e.width}wide={e.width>e.height&&e.height>=K.tabletShortestSide}/>}
        </Ty>,modalPresentationStyle:"fullScreen",swipeBackBehavior:Go?"minimize":"disabled"})}finally{kf.exit()}})();
