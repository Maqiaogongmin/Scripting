import{Button as Al,Device as Wu,HStack as Sl,Image as Jp,Label as Gp,Navigation as Qu,GeometryReader as Vp,Script as Kp,Spacer as Zp,Tab as _p,TabView as $p,Text as Ui,VStack as Qi,ZStack as Fu,useEffect as zu,useMemo as ns,useObservable as eh,useState as Fe}from"scripting";var os=[{remoteId:73,key:"built_in:bench_press",japaneseName:"ベンチプレス",chineseName:"杠铃卧推",englishName:"Bench Press",bodyPart:"胸",equipment:"卧推凳、杠铃",primaryMuscles:"胸大肌 · 三头 · 前束",description:"仰卧在卧推凳上，肩胛下沉稳定，控制杠铃降至胸前，用胸部和三头协同推起。握距可调节侧重不同胸区。",imagePaths:[],isCustom:!1},{remoteId:184,key:"built_in:deadlift",japaneseName:"デッドリフト",chineseName:"传统硬拉",englishName:"Deadlifts",bodyPart:"背",equipment:"杠铃",primaryMuscles:"臀腿后侧 · 背部 · 核心",description:"双脚与肩同宽站于杠铃后方，保持背部挺直，双手握杠，髋膝协同发力将杠铃拉起至站直，控制下放归位。",imagePaths:[],isCustom:!1},{remoteId:348,key:"built_in:lateral_raise",japaneseName:"ダンベルサイドレイズ",chineseName:"哑铃侧平举",englishName:"Lateral Raises",bodyPart:"肩",equipment:"哑铃",primaryMuscles:"三角肌中束",description:"双手持哑铃置于身体两侧，手肘微屈，向两侧抬起至肩部高度，顶峰稍停后控制下放，全程避免耸肩借力。",imagePaths:[],isCustom:!1},{remoteId:615,key:"built_in:barbell_squat",japaneseName:"バーベルスクワット",chineseName:"杠铃深蹲",englishName:"Squats",bodyPart:"腿",equipment:"杠铃",primaryMuscles:"股四头 · 臀部 · 核心",description:"杠铃置于斜方肌上方，双脚与肩同宽，膝盖顺着脚尖方向缓慢下蹲至大腿与地面平行，保持核心收紧后站起。",imagePaths:[],isCustom:!1},{remoteId:458,key:"built_in:plank",japaneseName:"プランク",chineseName:"平板支撑",englishName:"Plank",bodyPart:"核心",equipment:"自重",primaryMuscles:"腹直肌 · 腹斜肌 · 核心稳定",description:"前臂撑地，身体保持一条直线，收紧腹部和臀部，避免塌腰或抬臀，保持自然呼吸尽量坚持。",imagePaths:[],isCustom:!1}];function Ln(e,n){let t=os.find(r=>r.key===e);return t?n==="ja"?t.japaneseName:n==="en"&&t.englishName?t.englishName:t.chineseName:e}function is(e){return{schemaVersion:()=>e.schemaVersion(),execute:(n,t)=>e.execute(n,t),fetchAll:(n,t)=>e.fetchAll(n,t),async fetchOne(n,t){try{let r=await e.fetchOne(n,t);return r===void 0?null:r}catch{return null}},transaction:n=>e.transaction(n.map(t=>({sql:t.sql,args:t.args??null})),{kind:"immediate"})}}function Hn(e){return e?1:0}function Jn(e){return e===1||e===!0||e==="1"}function To(e,n){if(typeof e!="string"||!e.trim())return n;try{return JSON.parse(e)}catch{return n}}var Qr=["great","good","meh","tired","sore"];function jo(e){return e&&Qr.includes(e)?e:null}function $e(e){return e==="free"?"free":"standard"}function Zt(e,n){return $e(e)==="free"?typeof n=="number"&&Number.isFinite(n)&&n>0?Math.floor(n):1:typeof n=="number"&&Number.isFinite(n)&&n>0?Math.floor(n):3}function _t(){let e=globalThis;return typeof e.crypto?.randomUUID=="function"?e.crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,n=>{let t=Math.floor(Math.random()*16);return(n==="x"?t:t&3|8).toString(16)})}function Le(){return Math.floor(Date.now()/1e3)}function wn(e){let n=new Date(e*1e3),t=n.getFullYear(),r=String(n.getMonth()+1).padStart(2,"0"),o=String(n.getDate()).padStart(2,"0");return`${t}-${r}-${o}`}function vl(e){return e?e.split(/\r?\n/).map(t=>t.trim()).filter(t=>t.length>0&&!t.includes("未完成训练计划")).join(`
`):""}function as(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),chineseName:String(e.chinese_name??""),englishName:String(e.english_name??""),bodyPart:String(e.body_part??""),equipment:String(e.equipment??""),primaryMuscles:String(e.primary_muscles??""),description:String(e.description??""),imagePaths:To(e.image_paths_json,[]),isCustom:Jn(e.is_custom),syncStatus:String(e.sync_status??"pending"),deleted:Jn(e.deleted),createdAt:Number(e.created_at??0),updatedAt:Number(e.updated_at??0)}}var Jo=class{db;constructor(n){this.db=n}async countAll(){let n=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM custom_exercises");return Number(n?.cnt??0)}async seedIfEmpty(n){if(await this.countAll()>0||n.length===0)return 0;let r=Le(),o=n.map(i=>({sql:`INSERT INTO custom_exercises
        (sync_id, remote_id, chinese_name, english_name, body_part, equipment, primary_muscles,
         description, image_paths_json, is_custom, sync_status, deleted, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'synced', 0, ?, ?)`,args:[_t(),i.remoteId??null,i.chineseName.trim(),(i.englishName??"").trim(),i.bodyPart.trim(),(i.equipment??"").trim(),(i.primaryMuscles??"").trim(),(i.description??"").trim(),JSON.stringify(i.imagePaths??[]),Hn(i.isCustom??!1),r,r]}));return await this.db.transaction(o),n.length}async listExercises(n){let t=n?.includeDeleted?"":"WHERE deleted = 0";return(await this.db.fetchAll(`SELECT * FROM custom_exercises ${t} ORDER BY body_part ASC, chinese_name ASC, id ASC`)).map(as)}async getById(n){let t=await this.db.fetchOne("SELECT * FROM custom_exercises WHERE id = ?",[n]);return t?as(t):null}async getBySyncId(n){let t=await this.db.fetchOne("SELECT * FROM custom_exercises WHERE sync_id = ?",[n]);return t?as(t):null}async findByName(n){let t=n.trim().toLowerCase();return t?(await this.listExercises()).find(o=>o.chineseName.trim().toLowerCase()===t||o.englishName.trim().toLowerCase()===t)??null:null}async saveExercise(n){let t=Le(),r=n.id!=null?await this.getById(n.id):n.syncId?await this.getBySyncId(n.syncId):null,o=r?.syncId||n.syncId||_t(),i=n.chineseName.trim(),a=(n.englishName??r?.englishName??"").trim(),l=n.bodyPart.trim(),g=(n.equipment??r?.equipment??"").trim(),s=(n.primaryMuscles??r?.primaryMuscles??"").trim(),c=(n.description??r?.description??"").trim(),d=n.imagePaths??r?.imagePaths??[],f=n.isCustom??r?.isCustom??!0;r?await this.db.execute(`UPDATE custom_exercises
         SET remote_id = ?, chinese_name = ?, english_name = ?, body_part = ?,
             equipment = ?, primary_muscles = ?, description = ?, image_paths_json = ?,
             is_custom = ?, sync_status = 'pending', deleted = 0, updated_at = ?
         WHERE id = ?`,[n.remoteId??r.remoteId,i,a,l,g,s,c,JSON.stringify(d),Hn(f),t,r.id]):await this.db.execute(`INSERT INTO custom_exercises
          (sync_id, remote_id, chinese_name, english_name, body_part, equipment, primary_muscles,
           description, image_paths_json, is_custom, sync_status, deleted, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,[o,n.remoteId??null,i,a,l,g,s,c,JSON.stringify(d),Hn(f),t,t]);let m=await this.getBySyncId(o);if(!m)throw new Error("Failed to read back saved exercise");return m}async deleteExercise(n){let t=Le();await this.db.execute("UPDATE custom_exercises SET deleted = 1, sync_status = 'pending', updated_at = ? WHERE id = ?",[t,n])}resolveImagePath(n,t){let r=n.trim();if(!r)return"";let o=Math.max(r.lastIndexOf("/"),r.lastIndexOf("\\")),i=o>=0?r.slice(o+1):r;return`${t.endsWith("/")?t.slice(0,-1):t}/${i}`}};function Ju(e){return $e(e.recordMode)==="free"?0:(Number(e.weight)||0)*(Number(e.reps)||0)}function Gu(e,n,t=1){let r=new Date(n*1e3);switch(r.setHours(0,0,0,0),e){case"day":return Math.floor(r.getTime()/1e3);case"week":{let o=r.getDay(),a=((o===0?7:o)-t+7)%7;return r.setDate(r.getDate()-a),Math.floor(r.getTime()/1e3)}case"month":return r.setDate(1),Math.floor(r.getTime()/1e3);case"year":return r.setMonth(0,1),Math.floor(r.getTime()/1e3)}}function kl(e,n){let t=n.filter(i=>$e(i.recordMode)!=="free"),r=t.reduce((i,a)=>i+Ju(a),0),o=e.reduce((i,a)=>a.endedAt==null||a.endedAt<a.startedAt?i:i+(a.endedAt-a.startedAt),0);return{sessionCount:e.length,setCount:t.length,totalVolume:r,durationSeconds:o,freeRecordCount:n.length-t.length}}function Tl(e){let n=new Map;for(let t of e){if(!t.sets&&!t.free&&t.endedAt!=null)continue;let r=new Date(t.startedAt*1e3),o=wn(t.startedAt),i=n.get(o);i||(i={dateKey:o,year:r.getFullYear(),month:r.getMonth()+1,day:r.getDate(),sessionCount:0,setCount:0,freeRecordCount:0,totalVolume:0,durationSeconds:0,mood:null,dayNames:[],notes:[],userNotes:[],incomplete:!1},n.set(o,i)),i.sessionCount+=1,i.setCount+=t.sets,i.freeRecordCount+=t.free,i.totalVolume+=t.volume,t.endedAt!=null&&t.endedAt>=t.startedAt&&(i.durationSeconds+=t.endedAt-t.startedAt);let a=jo(t.mood);a&&(i.mood=a);let l=t.dayName.trim();l&&!i.dayNames.includes(l)&&i.dayNames.push(l);let g=t.note.trim();if(g){i.notes.push(g);let s=vl(g);s&&i.userNotes.push(s),g.includes("未完成训练计划")&&(i.incomplete=!0)}}return n}function wl(e,n,t=1){let r={day:0,week:0,month:0,year:0},o=Object.keys(r),i=o.map(g=>wn(Gu(g,n,t))),a=null,l=0;for(let[g,s]of e)!s.setCount&&!s.freeRecordCount||((!a||g<a)&&(a=g),l++,o.forEach((c,d)=>{g>=i[d]&&(r[c]+=s.totalVolume)}));return{firstWorkoutDayKey:a,totalWorkoutDays:l,volumeByRange:r}}function Xi(e){return!Number.isFinite(e)||e===0?"0":Math.abs(e-Math.round(e))<.001?Math.round(e).toLocaleString("en-US"):e.toFixed(1)}function ji(e){let n=Math.max(0,Math.floor(e)),t=Math.floor(n/3600),r=Math.floor(n%3600/60),o=n%60;return t>0?`${t}:${String(r).padStart(2,"0")}:${String(o).padStart(2,"0")}`:`${r}:${String(o).padStart(2,"0")}`}function ss(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),name:String(e.name??""),totalWeeks:Number(e.total_weeks??4),daysPerWeek:Number(e.days_per_week??4),archived:Jn(e.archived),completedWeeks:To(e.completed_weeks_json,[]),syncStatus:String(e.sync_status??"pending"),deleted:Jn(e.deleted),createdAt:Number(e.created_at??0),updatedAt:Number(e.updated_at??0)}}var Ji="SELECT MAX(id) FROM local_training_days GROUP BY routine_id, week, day";function Vi(e){let n=$e(e.recordMode);return{exerciseName:String(e.exerciseName??e.name??"").trim(),exerciseId:e.exerciseId??null,exerciseSyncId:e.exerciseSyncId??null,targetSets:Zt(n,e.targetSets),targetReps:n==="free"?null:e.targetReps??null,targetWeight:e.targetWeight??null,targetDurationSeconds:n==="free"?e.targetDurationSeconds??0:null,restSeconds:e.restSeconds??e.targetRestSeconds??null,recordMode:n,note:e.note??""}}function ls(e){let n=To(e.actions_json,[]);return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),routineId:Number(e.routine_id),week:Number(e.week),day:Number(e.day),name:String(e.name??""),actions:n.map(Vi),syncStatus:String(e.sync_status??"pending"),updatedAt:Number(e.updated_at??0)}}function Go(e){let n=To(e.actions_snapshot_json,[]);return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),routineId:Number(e.routine_id),dayId:e.day_id==null?null:Number(e.day_id),routineNameSnapshot:String(e.routine_name_snapshot??""),routineSyncIdSnapshot:String(e.routine_sync_id_snapshot??""),dayNameSnapshot:String(e.day_name_snapshot??""),dayWeekSnapshot:e.day_week_snapshot==null?null:Number(e.day_week_snapshot),dayIndexSnapshot:e.day_index_snapshot==null?null:Number(e.day_index_snapshot),daySyncIdSnapshot:String(e.day_sync_id_snapshot??""),actionsSnapshot:n.map(Vi),actionsCustomized:Jn(e.actions_customized),startedAt:Number(e.started_at??0),endedAt:e.ended_at==null?null:Number(e.ended_at),note:String(e.note??""),mood:jo(e.mood),syncStatus:String(e.sync_status??"pending"),updatedAt:Number(e.updated_at??0)}}function Gi(e){return{id:Number(e.id),syncId:String(e.sync_id??""),remoteId:e.remote_id==null?null:Number(e.remote_id),sessionId:Number(e.session_id),routineId:Number(e.routine_id),dayId:e.day_id==null?null:Number(e.day_id),exerciseName:String(e.exercise_name??""),actionIndex:Number(e.action_index??-1),setIndex:Number(e.set_index??1),weight:Number(e.weight??0),reps:Number(e.reps??0),rir:e.rir==null?null:Number(e.rir),durationSeconds:Number(e.duration_seconds??0),actualWeight:e.actual_weight==null?null:Number(e.actual_weight),actualReps:e.actual_reps==null?null:Number(e.actual_reps),actualDurationSeconds:e.actual_duration_seconds==null?null:Number(e.actual_duration_seconds),restSeconds:e.rest_seconds==null?null:Number(e.rest_seconds),hasActualValues:Jn(e.has_actual_values),recordMode:$e(e.record_mode),note:String(e.note??""),noteEdited:Jn(e.note_edited),syncStatus:String(e.sync_status??"pending"),createdAt:Number(e.created_at??0)}}function Vu(e){return{id:Number(e.id),sessionId:Number(e.session_id),actionIndex:Number(e.action_index),setIndex:Number(e.set_index),weightText:String(e.weight_text??""),repsText:String(e.reps_text??""),durationText:String(e.duration_text??""),restText:String(e.rest_text??""),noteText:String(e.note_text??""),noteEdited:Jn(e.note_edited),updatedAt:Number(e.updated_at??0)}}var Vo=class{db;getDeviceId;constructor(n,t=()=>"local-device"){this.db=n,this.getDeviceId=t}queueStep(n,t,r,o,i,a){return{sql:`INSERT INTO local_sync_queue
        (event_id, device_id, entity_type, entity_id, entity_sync_id, action, payload, status, attempts, created_at, updated_at)
        VALUES (?, ?, ?, (${t}), ?, ?, ?, 'pending', 0, ?, ?)`,args:[_t(),this.getDeviceId(),n,`${n}:${r}`,o,JSON.stringify(i),a,a]}}async listRoutines(n){let t=[];n?.includeDeleted||t.push("deleted = 0"),n?.includeArchived===!1&&t.push("archived = 0");let r=t.length>0?`WHERE ${t.join(" AND ")}`:"";return(await this.db.fetchAll(`SELECT *, (SELECT count(*) FROM local_training_days d
         WHERE d.routine_id = local_routines.id AND d.id IN (${Ji}) AND json_array_length(d.actions_json) > 0) AS scheduled_days
       FROM local_routines ${r} ORDER BY archived ASC, updated_at DESC, id DESC`)).map(i=>({...ss(i),scheduledDays:Number(i.scheduled_days)}))}async getRoutine(n){let t=await this.db.fetchOne("SELECT * FROM local_routines WHERE id = ?",[n]);return t?ss(t):null}async getRoutineBySyncId(n){let t=await this.db.fetchOne("SELECT * FROM local_routines WHERE sync_id = ?",[n]);return t?ss(t):null}async listDaysForRoutine(n){return(await this.db.fetchAll(`SELECT * FROM local_training_days WHERE routine_id = ? AND id IN (${Ji}) ORDER BY week, day`,[n])).map(ls)}async getTrainingDay(n){let t=await this.db.fetchOne("SELECT * FROM local_training_days WHERE id = ?",[n]);return t?ls(t):null}async saveRoutine(n){let t=Le(),r=Math.max(1,Math.floor(n.totalWeeks??4)),o=Math.max(1,Math.floor(n.daysPerWeek??4)),i=n.archived??!1,a=[...new Set(n.completedWeeks??[])].sort((f,m)=>f-m),l=n.id!=null?await this.getRoutine(n.id):n.syncId?await this.getRoutineBySyncId(n.syncId):null,g=l?.syncId||n.syncId||_t(),s=[];if(l?s.push({sql:`UPDATE local_routines
          SET name = ?, total_weeks = ?, days_per_week = ?, archived = ?, completed_weeks_json = ?,
              sync_status = 'pending', deleted = 0, updated_at = ?
          WHERE id = ?`,args:[n.name.trim(),r,o,Hn(i),JSON.stringify(a),t,l.id]}):s.push({sql:`INSERT INTO local_routines
          (sync_id, name, total_weeks, days_per_week, archived, completed_weeks_json, sync_status, deleted, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', 0, ?, ?)`,args:[g,n.name.trim(),r,o,Hn(i),JSON.stringify(a),t,t]}),n.days)for(let f of n.days){let m=JSON.stringify(f.actions.map(Vi)),A=f.syncId||_t(),p=`SELECT id FROM local_routines WHERE sync_id = '${g.replace(/'/g,"''")}'`;s.push({sql:`UPDATE local_training_days
            SET name = ?, actions_json = ?, sync_status = 'pending', updated_at = ?
            WHERE routine_id = (${p}) AND week = ? AND day = ?`,args:[f.name.trim(),m,t,f.week,f.day]}),s.push({sql:`INSERT INTO local_training_days
            (sync_id, routine_id, week, day, name, actions_json, sync_status, updated_at)
            SELECT ?, (${p}), ?, ?, ?, ?, 'pending', ?
            WHERE NOT EXISTS (
              SELECT 1 FROM local_training_days
              WHERE routine_id = (${p}) AND week = ? AND day = ?
            )`,args:[A,f.week,f.day,f.name.trim(),m,t,f.week,f.day]})}let c=`SELECT id FROM local_routines WHERE sync_id = '${g.replace(/'/g,"''")}'`;s.push(this.queueStep("routine",c,g,"upsert",{syncId:g,name:n.name.trim(),totalWeeks:r,daysPerWeek:o,archived:i,completedWeeks:a,deleted:!1,updatedAt:t},t)),await this.db.transaction(s);let d=await this.getRoutineBySyncId(g);if(!d)throw new Error("Failed to read back saved routine");return d}async saveTrainingDay(n,t,r,o,i){let a=Le(),l=i.map(Vi),g=JSON.stringify(l),s=await this.db.fetchOne(`SELECT * FROM local_training_days WHERE routine_id = ? AND week = ? AND day = ? AND id IN (${Ji})`,[n,t,r]),c=await this.getRoutine(n);if(!c)throw new Error(`Routine ${n} not found`);let d=[];s?d.push({sql:"UPDATE local_training_days SET name = ?, actions_json = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[o.trim(),g,a,Number(s.id)]}):d.push({sql:`INSERT INTO local_training_days (sync_id, routine_id, week, day, name, actions_json, sync_status, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, 'pending', ?)`,args:[_t(),n,t,r,o.trim(),g,a]}),d.push({sql:"UPDATE local_routines SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,n]}),d.push(this.queueStep("routine",`SELECT ${n}`,c.syncId,"upsert",{syncId:c.syncId,updatedAt:a},a)),await this.db.transaction(d);let f=await this.db.fetchOne(`SELECT * FROM local_training_days WHERE routine_id = ? AND week = ? AND day = ? AND id IN (${Ji})`,[n,t,r]);if(!f)throw new Error("Failed to read back training day");return ls(f)}async setRoutineArchived(n,t){let r=await this.getRoutine(n);if(!r)return;let o=Le();await this.db.transaction([{sql:"UPDATE local_routines SET archived = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[Hn(t),o,n]},this.queueStep("routine",`SELECT ${n}`,r.syncId,"upsert",{syncId:r.syncId,archived:t,updatedAt:o},o)])}async toggleRoutineWeekCompleted(n,t){let r=await this.getRoutine(n);if(!r)return[];let o=new Set(r.completedWeeks);o.has(t)?o.delete(t):o.add(t);let i=[...o].sort((l,g)=>l-g),a=Le();return await this.db.transaction([{sql:"UPDATE local_routines SET completed_weeks_json = ?, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[JSON.stringify(i),a,n]},this.queueStep("routine",`SELECT ${n}`,r.syncId,"upsert",{syncId:r.syncId,completedWeeks:i,updatedAt:a},a)]),i}async deleteRoutine(n){let t=await this.getRoutine(n);if(!t)return;let r=Le();await this.db.transaction([{sql:"UPDATE local_routines SET deleted = 1, sync_status = 'pending', updated_at = ? WHERE id = ?",args:[r,n]},this.queueStep("routine",`SELECT ${n}`,t.syncId,"delete",{syncId:t.syncId,deleted:!0,updatedAt:r},r)])}async startSessionFromDay(n,t){let r=await this.getRoutine(n);if(!r)throw new Error(`Routine ${n} not found`);let o=await this.getTrainingDay(t);if(!o)throw new Error(`TrainingDay ${t} not found`);let i=Le(),a=_t();await this.db.transaction([{sql:`INSERT INTO local_workout_sessions
          (sync_id, routine_id, day_id, routine_name_snapshot, routine_sync_id_snapshot,
           day_name_snapshot, day_week_snapshot, day_index_snapshot, day_sync_id_snapshot,
           actions_snapshot_json, actions_customized, started_at, ended_at, note, mood, sync_status, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL, '', '', 'pending', ?)`,args:[a,r.id,o.id,r.name,r.syncId,o.name,o.week,o.day,o.syncId,JSON.stringify(o.actions),i,i]},this.queueStep("workout_session",`SELECT id FROM local_workout_sessions WHERE sync_id = '${a}'`,a,"upsert",{syncId:a,routineSyncId:r.syncId,daySyncId:o.syncId,routineNameSnapshot:r.name,dayNameSnapshot:o.name,startedAt:i,updatedAt:i},i)]);let l=await this.db.fetchOne("SELECT * FROM local_workout_sessions WHERE sync_id = ?",[a]);if(!l)throw new Error("Failed to read back created session");return Go(l)}async getSession(n){let t=await this.db.fetchOne("SELECT * FROM local_workout_sessions WHERE id = ?",[n]);return t?Go(t):null}async getSessionWithLogs(n){let t=await this.getSession(n);if(!t)return null;let r=await this.getLogsForSession(n),o=await this.getDraftsForSession(n);return{session:t,logs:r,drafts:o}}async getLogsForSession(n){return(await this.db.fetchAll(`SELECT * FROM local_workout_logs
       WHERE session_id = ?
       ORDER BY created_at ASC, id ASC, set_index ASC`,[n])).map(Gi)}async getDraftsForSession(n){return(await this.db.fetchAll(`SELECT * FROM local_workout_set_drafts
       WHERE session_id = ?
       ORDER BY action_index ASC, set_index ASC`,[n])).map(Vu)}async findResumableSession(){let n=Le(),t=await this.db.fetchOne(`SELECT s.* FROM local_workout_sessions s
       WHERE s.ended_at IS NULL AND s.started_at BETWEEN ? AND ?
         AND CASE WHEN json_valid(s.actions_snapshot_json) THEN json_array_length(s.actions_snapshot_json) > 0 ELSE 0 END
         AND (
         EXISTS (SELECT 1 FROM local_workout_logs WHERE session_id = s.id) OR
         EXISTS (SELECT 1 FROM local_workout_set_drafts WHERE session_id = s.id)
       )
       ORDER BY s.started_at DESC, s.id DESC LIMIT 1`,[n-1440*60,n]);if(!t)return null;let r=Go(t),o=await this.getLogsForSession(r.id),i=await this.getDraftsForSession(r.id);return{session:r,logs:o,drafts:i}}async upsertSetDraft(n){let t=this.draftStep(n);await this.db.execute(t.sql,t.args)}draftStep(n){return{sql:`INSERT INTO local_workout_set_drafts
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
         updated_at = excluded.updated_at`,args:[n.sessionId,n.actionIndex,n.setIndex,n.weightText,n.repsText,n.durationText,n.restText,n.noteText,Hn(n.noteEdited),Le()]}}async deleteSetDraft(n,t,r){await this.db.execute("DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ? AND set_index = ?",[n,t,r])}async deleteDraftsForAction(n,t){await this.db.execute("DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ?",[n,t])}async saveSetLog(n,t){let r=await this.db.fetchOne(`SELECT * FROM local_workout_logs
       WHERE session_id = ? AND action_index = ? AND set_index = ?
       ORDER BY id DESC LIMIT 1`,[n.sessionId,n.actionIndex,n.setIndex]),o=t&&!r?await this.restUpdateSteps(t.logId,t.seconds):[];return this.writeSetLog(n,r,!0,o)}completedNoteSteps(n,t,r){let o=n.syncId||_t();return{steps:[this.draftStep(t),{sql:`UPDATE local_workout_logs SET note = ?, note_edited = 1, sync_id = ?, sync_status = 'pending'
              WHERE id = ? AND session_id = ?`,args:[t.noteText,o,n.id,t.sessionId]},{sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[r,t.sessionId]},this.queueStep("workout_log",`SELECT ${Number(n.id)}`,o,"upsert",{...n,syncId:o,note:t.noteText,noteEdited:!0,updatedAt:r},r)],apply:()=>Object.assign(n,{syncId:o,note:t.noteText,noteEdited:!0})}}async saveCompletedNote(n,t){let r=this.completedNoteSteps(n,t,Le());await this.db.transaction(r.steps),r.apply()}async updateSetLog(n,t){let r=await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[n]);if(!r)throw new Error(`Workout log ${n} not found`);return this.writeSetLog({...Gi(r),...t},r,!1)}async writeSetLog(n,t,r,o=[]){let i=this.appendLogSteps(n,t,r,o);await this.db.transaction(o);let a=t?await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[Number(t.id)]):await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE sync_id = ?",[i]);if(!a)throw new Error("Failed to read back saved log");return Gi(a)}appendLogSteps(n,t,r,o,i){let a=Le(),l=t?String(t.sync_id||_t()):_t(),g=$e(n.recordMode);return t?o.push({sql:`UPDATE local_workout_logs
          SET exercise_name = ?, weight = ?, reps = ?, rir = ?, duration_seconds = ?,
              actual_weight = ?, actual_reps = ?, actual_duration_seconds = ?,
              rest_seconds = ?, has_actual_values = 1, record_mode = ?,
              note = ?, note_edited = ?, sync_status = 'pending', sync_id = ?
          WHERE id = ?`,args:[n.exerciseName,n.weight,n.reps,n.rir??null,n.durationSeconds,n.actualWeight,n.actualReps,n.actualDurationSeconds,n.restSeconds,g,n.note,Hn(n.noteEdited),l,Number(t.id)]}):o.push({sql:`INSERT INTO local_workout_logs
          (sync_id, session_id, routine_id, day_id, exercise_name, action_index, set_index,
           weight, reps, rir, duration_seconds, actual_weight, actual_reps, actual_duration_seconds,
           rest_seconds, has_actual_values, record_mode, note, note_edited, sync_status, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 'pending', ?)`,args:[l,n.sessionId,n.routineId,n.dayId,n.exerciseName,n.actionIndex,n.setIndex,n.weight,n.reps,n.rir??null,n.durationSeconds,n.actualWeight,n.actualReps,n.actualDurationSeconds,n.restSeconds,g,n.note,Hn(n.noteEdited),i??a]}),r&&o.push({sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ? AND set_index = ?",args:[n.sessionId,n.actionIndex,n.setIndex]}),o.push({sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,n.sessionId]}),o.push(this.queueStep("workout_log",t?`SELECT id FROM local_workout_logs WHERE id = ${Number(t.id)}`:`SELECT id FROM local_workout_logs WHERE sync_id = '${l.replace(/'/g,"''")}'`,l,"upsert",{syncId:l,sessionId:n.sessionId,actionIndex:n.actionIndex,setIndex:n.setIndex,exerciseName:n.exerciseName,recordMode:g,weight:n.weight,reps:n.reps,durationSeconds:n.durationSeconds,restSeconds:n.restSeconds,note:n.note,noteEdited:n.noteEdited,updatedAt:a},a)),l}async saveHistory(n){let t=[];for(let{sessionId:r,meta:o,logs:i}of n){let a=await this.getSession(r);if(a?.endedAt==null)throw new Error("Session missing or still active");if(o&&t.push(...this.metaSteps(a,o)),!i.length)continue;let l=await this.getLogsForSession(r),g=l.reduce((s,c)=>Math.max(s,c.actionIndex+1),a.actionsSnapshot.length);for(let s of i)if(s.id>0){let c=l.find(d=>d.id===s.id);if(!c||c.syncId!==s.syncId)throw new Error("Workout log changed");this.appendLogSteps(s,{id:c.id,sync_id:c.syncId},!1,t)}else{let c={...s,sessionId:r,routineId:a.routineId,dayId:a.dayId,actionIndex:g++,setIndex:1};this.appendLogSteps(c,null,!1,t,o?.startedAt??a.startedAt)}}t.length&&await this.db.transaction(t)}async undoSetLog(n){let{sessionId:t,actionIndex:r,setIndex:o}=n,i=await this.db.fetchOne(`SELECT * FROM local_workout_logs
       WHERE session_id = ? AND action_index = ? AND set_index = ?
       LIMIT 1`,[t,r,o]);if(!i)throw new Error("Workout log not found");let a=Le(),l=String(i.sync_id||""),g=[this.draftStep(n),{sql:"DELETE FROM local_workout_logs WHERE id = ?",args:[Number(i.id)]},{sql:"UPDATE local_workout_sessions SET updated_at = ?, sync_status = 'pending' WHERE id = ?",args:[a,t]}];l&&g.push(this.queueStep("workout_log",`SELECT ${Number(i.id)}`,l,"delete",{syncId:l,deleted:!0,updatedAt:a},a)),await this.db.transaction(g)}async updateLogRestSeconds(n,t){let r=await this.restUpdateSteps(n,t);r.length&&await this.db.transaction(r)}async restUpdateSteps(n,t){let r=await this.db.fetchOne("SELECT * FROM local_workout_logs WHERE id = ?",[n]);if(!r||r.rest_seconds===t)return[];let o=Le(),i=String(r.sync_id||""),a=[{sql:"UPDATE local_workout_logs SET rest_seconds = ?, sync_status = 'pending' WHERE id = ?",args:[t,n]}];return i&&a.push(this.queueStep("workout_log",`SELECT ${n}`,i,"upsert",{syncId:i,restSeconds:t,updatedAt:o},o)),a}async updateSessionActionsSnapshot(n,t,r){let o=await this.getSession(n);if(!o||o.endedAt!=null)throw new Error("Workout session is no longer active");let i=Le();await this.db.transaction([{sql:`UPDATE local_workout_sessions
          SET actions_snapshot_json = ?, actions_customized = 1, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[JSON.stringify(t),i,n]},{sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ? AND action_index = ?",args:[n,r]},this.queueStep("workout_session",`SELECT ${n}`,o.syncId,"upsert",{syncId:o.syncId,actionsCustomized:!0,actionsSnapshot:t,updatedAt:i},i)])}async finishSession(n,t={},r=[]){let o=await this.getSession(n);if(!o)return;let i=Le(),a=t.endedAt??i,l=t.note!==void 0?t.note:o.note,g=t.mood!==void 0?t.mood??"":o.mood??"",s=r.map(({log:c,draft:d})=>this.completedNoteSteps(c,d,i));await this.db.transaction([...s.flatMap(c=>c.steps),{sql:`UPDATE local_workout_sessions
          SET ended_at = ?, note = ?, mood = ?, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[a,l,g,i,n]},this.queueStep("workout_session",`SELECT ${n}`,o.syncId,"upsert",{syncId:o.syncId,endedAt:a,note:l,mood:g,updatedAt:i},i)]);for(let c of s)c.apply()}async updateSessionMeta(n,t){let r=await this.getSession(n);r&&await this.db.transaction(this.metaSteps(r,t))}metaSteps(n,t){let r=n.id,o=Le(),i=t.startedAt??n.startedAt,a=t.endedAt!==void 0?t.endedAt:n.endedAt,l=t.note!==void 0?t.note:n.note,g=t.mood!==void 0?t.mood??"":n.mood??"";return[{sql:`UPDATE local_workout_sessions
          SET started_at = ?, ended_at = ?, note = ?, mood = ?, sync_status = 'pending', updated_at = ?
          WHERE id = ?`,args:[i,a,l,g,o,r]},this.queueStep("workout_session",`SELECT ${r}`,n.syncId,"upsert",{syncId:n.syncId,startedAt:i,endedAt:a,note:l,mood:g,updatedAt:o},o)]}async deleteSession(n){let t=await this.getSession(n);if(!t)return;let r=await this.getLogsForSession(n),o=Le(),i=[{sql:"DELETE FROM local_workout_set_drafts WHERE session_id = ?",args:[n]},{sql:"DELETE FROM local_workout_logs WHERE session_id = ?",args:[n]},{sql:"DELETE FROM local_workout_sessions WHERE id = ?",args:[n]}];for(let a of r)a.syncId&&i.push(this.queueStep("workout_log",`SELECT ${a.id}`,a.syncId,"delete",{syncId:a.syncId,deleted:!0,updatedAt:o},o));i.push(this.queueStep("workout_session",`SELECT ${n}`,t.syncId,"delete",{syncId:t.syncId,deleted:!0,updatedAt:o},o)),await this.db.transaction(i)}async listSessionsInRange(n,t){return(await this.db.fetchAll(`SELECT * FROM local_workout_sessions
       WHERE started_at >= ? AND started_at <= ?
       ORDER BY started_at ASC, id ASC`,[n,t])).map(Go)}async listSessionsForDate(n){let[t,r,o]=n.split("-").map(Number),i=Math.floor(new Date(t,r-1,o,0,0,0,0).getTime()/1e3),a=Math.floor(new Date(t,r-1,o,23,59,59,999).getTime()/1e3),l=await this.listSessionsInRange(i,a),g=[];for(let s of l){if(wn(s.startedAt)!==n)continue;let c=await this.getLogsForSession(s.id),d=await this.getDraftsForSession(s.id);g.push({session:s,logs:c,drafts:d})}return g}async listAllSessionsWithLogs(){let t=(await this.db.fetchAll("SELECT * FROM local_workout_sessions ORDER BY started_at DESC, id DESC")).map(Go),r=[];for(let o of t){let i=await this.getLogsForSession(o.id),a=await this.getDraftsForSession(o.id);r.push({session:o,logs:i,drafts:a})}return r}async getStats(n,t){let r=await this.listSessionsInRange(n,t),o=await this.db.fetchAll("SELECT * FROM local_workout_logs WHERE created_at >= ? AND created_at <= ?",[n,t]);return kl(r,o.map(Gi))}async getMonthRecords(n,t){let r=new Date(n,t-1,1).getTime()/1e3,o=new Date(n,t,1).getTime()/1e3-1;return this.getDailyRecords(r,o)}async latestMood(n){let t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),r=await this.db.fetchOne(`SELECT mood FROM local_workout_sessions s WHERE started_at < ?
       AND mood IN (${Qr.map(()=>"?").join(",")})
       AND (ended_at IS NULL OR EXISTS (SELECT 1 FROM local_workout_logs WHERE session_id=s.id))
       ORDER BY started_at DESC, id DESC LIMIT 1`,[t.getTime()/1e3,...Qr]);return jo(r?.mood)}async getDailyRecords(n,t){let r=await this.db.fetchAll(`SELECT s.started_at AS startedAt, s.ended_at AS endedAt, s.mood, s.note,
              COALESCE(NULLIF(TRIM(s.day_name_snapshot), ''), d.name, '') AS dayName,
              COUNT(l.id) - COUNT(CASE WHEN l.record_mode='free' THEN 1 END) AS sets,
              COUNT(CASE WHEN l.record_mode='free' THEN 1 END) AS free,
              TOTAL(CASE WHEN l.record_mode='free' THEN 0 ELSE l.weight*l.reps END) AS volume
       FROM local_workout_sessions s
       LEFT JOIN local_training_days d ON d.id=s.day_id
       LEFT JOIN local_workout_logs l ON l.session_id=s.id
       WHERE s.started_at BETWEEN ? AND ?
       GROUP BY s.id ORDER BY s.started_at, s.id`,[n,t]);return Tl(r)}async getProfileSummary(n,t=1){return wl(await this.getDailyRecords(0,n+86400),n,t)}async listPendingSyncEvents(n=50){return this.db.fetchAll("SELECT * FROM local_sync_queue WHERE status = 'pending' ORDER BY id ASC LIMIT ?",[n])}async countPendingSyncEvents(){let n=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_sync_queue WHERE status = 'pending'");return Number(n?.cnt??0)}async markSyncEventsSynced(n,t){if(n.length===0)return;let r=Le(),o=n.map(i=>({sql:`UPDATE local_sync_queue
        SET status = 'synced', server_seq = COALESCE(?, server_seq), updated_at = ?
        WHERE event_id = ?`,args:[t??null,r,i]}));await this.db.transaction(o)}async hasAnyVisibleData(){let n=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_routines WHERE deleted = 0"),t=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_workout_sessions"),r=await this.db.fetchOne("SELECT COUNT(*) AS cnt FROM local_workout_logs");return Number(n?.cnt??0)>0||Number(t?.cnt??0)>0||Number(r?.cnt??0)>0}};var Ki={zh:{appName:"有思",tabHome:"首页",tabPlan:"训练计划",tabExercises:"动作库",tabProfile:"我的",commonCancel:"取消",commonDelete:"删除",commonEdit:"编辑",commonSave:"保存",commonAdd:"添加",commonRestore:"恢复",commonUnknownError:"未知错误",language:"语言",languageSystem:"跟随系统",aboutYours:"关于有思（Yours）",planTitle:"训练计划",planCreate:"新建",planNewName:"新训练计划",planActive:"使用中",planArchived:"已归档",planArchive:"归档",planRestoreActive:"恢复使用",planNoActive:"还没有训练计划。",planNoArchived:"还没有已归档的训练计划。",planCount:"共 {count} 个计划 · 本地优先",planDeleteTitle:"删除训练计划",planDeleteMessage:"确定要删除「{name}」吗？此操作会先在本地生效，并进入待同步队列。",planLocalSaveFailed:"本地训练计划保存失败：{error}",planDaySelection:"训练日选择",planSummary:"{weeks} 周 · 每周 {days} 天",planScheduledDays:"{summary} · 已编排 {count} 个训练日",planWeek:"第 {week} 周",planMarkWeekComplete:"标记为已完成",planUnmarkWeekComplete:"取消完成标记",planNoActions:"当天未安排动作，点击添加",planRestoreArchivedTitle:"恢复使用这份计划？",planRestoreArchivedMessage:"已归档计划需要先恢复为使用中，才能开始训练。",planDatabaseInitFailed:"本地训练数据库初始化失败：{error}",planEditTitle:"编辑训练计划",planName:"计划名称",planCycle:"训练周期",planWeeksSuffix:" 周  (1–12)",planDaysPerWeek:"每周训练日",planDaysSuffix:" 天  (1–7)",planArrangement:"动作安排",planDayTitle:"第 {week} 周 · D{day}",planDayName:"训练日名称",planAddExercise:"添加动作",planActionList:"动作列表 ({count})",planNoExerciseHint:"还没有动作。点击「添加动作」从动作库选择。",planRemove:"移除",planSetSuffix:"组",planRepSuffix:"次",planRest:"休息",planDuration:"持续时间",planWeight:"重量",planNoteHint:"备注：例如 RIR 2；次数范围 6-8；动作节奏慢下放",planAddFromLibrary:"从动作库添加",planSelectedCount:"已选 {count}",planSearchLibrary:"搜索本地动作库",planNoMatchingExercise:"没有找到匹配动作。可以先到动作库页面添加。",planAdded:"已添加",workoutEndTitle:"结束训练？",workoutEndIncomplete:"已记录的训练数据会保留。你可以补充本次训练备注。",workoutEndEmpty:"当前训练还没有保存任何组记录。确认后会直接关闭训练模式。",workoutPostNote:"练后备注",workoutPostNoteHint:"例如：肩部不适，放弃侧平举",workoutEnd:"结束训练",workoutTimer:"训练计时",workoutSummary:"训练总结",workoutElapsed:"用时",workoutRestSeconds:"休息时间 s",workoutRest:"休息时间",workoutWeight:"重量",workoutUnitKg:"kg",workoutUnitSeconds:"s",workoutUndoSet:"撤销当前组记录",workoutComplete:"训练完成",workoutFinishSave:"结束并保存训练",workoutNote:"备注",workoutTrainingNote:"训练备注",workoutSavedBackup:"训练已保存，并已自动备份：{name}",workoutSavedBackupFailed:"训练已保存，但自动备份失败：{error}",workoutSetUndone:"已撤销当前组记录",workoutTimerStartFailed:"训练计时启动失败：{error}",workoutNoActions:"这个训练计划还没有可执行动作。请先编辑计划并补充动作。",workoutUndoLastReturnLog:"撤销最后一组，返回记录页",homeMonthTitle:"{year}年{month}月",homeWeekdays:"一,二,三,四,五,六,日",homeIncomplete:"未完成",homeDefaultRecordName:"训练记录",homeDefaultIncompleteRecordName:"未完成训练",moodGreat:"状态好",moodGood:"正好",moodMeh:"一般",moodTired:"累",moodSore:"不舒服",homeToday:"今天",homeRest:"休息",homeInProgress:"进行中",homeMetricSetsUnit:"组",homeMetricItemsUnit:"项",homeMetricMinutesUnit:"分钟",homeDateMonthDayWeekday:"{month}月{day}日 周{weekday}",homeMoodSemantics:"感受：{mood}",homeTrainedSemantics:"已训练",homeSelectedSemantics:"已选中",homeRecordUpdated:"训练记录已更新",homeSaveFailed:"保存失败：{error}",homeDeleteSessionTitle:"删除本次训练记录？",homeDeleteSessionMessage:"将删除 {time} 的训练记录及其 {count} 组数据。这个操作会进入服务器同步队列。",homeSessionDeleted:"本次训练记录已删除",homeDeleteFailed:"删除失败：{error}",homeWorkoutRecordTitle:"{month}月{day}日训练记录",homeSaving:"保存中...",homeNoSetRecords:"当天还没有可查看的训练组记录。",homeRecordCount:"{count} 组记录",homeStartedAt:"{time} 开始",homeSets:"组数",homeReps:"次数",homeWeightKg:"重量 kg",homeDashboardSettings:"仪表盘设置",homeCalendar:"日历",commonDone:"完成",sharePosterCreate:"生成海报",sharePosterSaving:"正在保存",sharePosterSaveFailed:"保存失败：{error}",sharePosterRenderFailed:"无法生成训练海报图片。",sharePosterPhotoFailed:"选择照片失败：{error}",sharePosterWorkoutName:"训练名称",sharePosterDate:"日期",sharePosterDuration:"总用时",sharePosterExerciseCount:"动作数",sharePosterSetCount:"总组数",sharePosterTotalVolume:"总容量",sharePosterNote:"训练备注",sharePosterBrand:"有思标识",sharePosterBrandPill:"有思",sharePosterExercisesUnit:"动作",sharePosterChangePhoto:"换一张",sharePosterSaveShort:"保存",sharePosterDateLabel:"{year}年{month}月{day}日 周{weekday}",sharePosterMoveTopLeft:"移到左上",sharePosterMoveTopRight:"移到右上",sharePosterMoveBottomLeft:"移到左下",sharePosterMoveBottomRight:"移到右下",sharePosterFreeRecord:"自由",sharePosterBackSemantics:"关闭分享海报",sharePosterSaveSemantics:"保存到照片",sharePosterSavedSemantics:"已保存到照片",sharePosterSaveNeedPhoto:"请先选择背景照片",sharePosterPosterIndex:"{label}海报（{index}/{total}）",sharePosterKindDate:"日历",sharePosterKindMood:"心情",sharePosterKindPhoto:"照片",sharePosterHideElement:"从海报中隐藏",sharePosterRestoreElement:"放回{label}",exerciseLibrary:"动作库",profileTitle:"我的",dataManagement:"数据管理",profileBackupPlaintextWarning:"备份文件包含训练数据，请妥善保存，不要公开分享。",profileICloudSignedOut:"当前设备未登录 iCloud，或 iCloud Drive 未启用。",profileICloudContainerUnavailable:"当前设备没有可用的 iCloud 数据目录。请检查 iCloud Drive 与 App ID 配置。",profileICloudUnsupported:"当前平台不支持 iCloud Drive。",profileICloudUnknown:"iCloud Drive 状态未知。",profileCheckUpdates:"检查更新",serverSync:"服务器同步",notCategorized:"未分类",all:"全部",exerciseAdd:"添加动作",exerciseEmpty:"本地动作库还没有动作。点击右上角「添加」先建立你的精选动作。",exerciseName:"名称",exerciseDescription:"介绍",profileVaultExportSummary:"Yours Vault 已导出：{plans} 个计划、{workouts} 份记录、{exercises} 个动作。",profileVaultExportAndroidSummary:"Yours Vault 已导出：{plans} 个计划、{workouts} 份记录、{exercises} 个动作。公共 Documents 会在后台同步。",profileVaultExportFailed:"Yours Vault 导出失败：{error}",profileVaultImportSummary:"已从 inbox 导入 {plans} 个计划、{exercises} 个动作{skipped}。",profileSkippedFiles:"，跳过 {count} 个文件",profileVaultImportFailed:"Yours Vault 导入失败：{error}",profileVaultImportArchiveFailed:"{count} 个已导入文件未能归档，可能会再次显示",profileVaultImportNoFiles:"未在 {sources} 找到可导入的 inbox 文件。",profileVaultImportSourcesUnavailable:"无法访问：{sources}。",profileBackupCreated:"备份包已创建：{name}",profileBackupShareTimedOut:"备份已创建；请确认所选位置已有文件。",profileBackupFailed:"备份失败：{error}",profileBackupExportedICloud:"备份包已导出到 iCloud Drive：{name}",profileICloudExportFailed:"iCloud Drive 导出失败：{error}",profileServerAddressSaved:"服务器备份地址已保存。",profileServerAddressCleared:"已清空服务器备份地址。",profileConfigureServerFirst:"请先配置服务器备份地址。",profileServerSyncFailed:"服务器同步失败：{error}",profileServerSyncComplete:"服务器同步完成。",profileServerAlreadyLatest:"已是最新，并刷新服务器快照。",profileServerSyncSummary:"已上传 {uploaded} 条变化，拉取 {downloaded} 条服务器事件，应用 {applied} 条。",profileNormalSyncFailedMessage:`普通同步失败：{error}

可以尝试从服务器备份恢复本机。恢复前会自动创建本地安全快照。`,profileRestoreComplete:"恢复完成",profileDatabasePreparing:"数据库刚刚完成恢复，连接正在重新准备。请稍后重试。",profileServerReturnedHtml:"服务器返回了网页页面，请检查地址是否为 Yours 备份服务器。",profileTargetServer:"目标服务器",planRecordModeStandard:"标准记录",planRecordModeFree:"自由记录",workoutRecordMode:"记录方式",workoutReplaceExercise:"替换本次动作",workoutChooseExercise:"选择",workoutExerciseReplaced:"已将「{from}」替换为「{to}」",workoutCompleteFreeRecord:"完成本项",workoutUndoFreeRecord:"撤销本项记录",workoutActivityElapsed:"本项用时",workoutSavedLocal:"训练已保存到本地。",workoutCompletedMixedSummary:"完成 {exercises} 个动作 · {sets} 组 · {freeRecords} 个自由项目",homeActivityRecordCount:"{count} 个活动记录",settingsTitle:"设置",appearanceTitle:"外观",themeLight:"浅色",themeDark:"深色",errorBackupMissing:"备份包不存在。",errorBackupEmpty:"服务器返回的备份包为空。",errorInvalidBackup:"所选文件不是有效的有思备份包。",errorBackupManifestMissing:"备份包缺少 manifest.json，无法确认格式。",errorBackupDatabaseMissing:"备份包缺少必要数据库文件。",errorInvalidServerAddress:"服务器地址格式不正确，请使用 https://example.com 这样的格式。",errorServerTimeout:"网络超时。请检查服务器地址、HTTPS 和当前网络。",errorServerTls:"HTTPS 握手失败。请检查服务器域名、证书和当前网络。",errorServerUnreachable:"无法连接服务器。请检查地址、端口、HTTPS 和反向代理配置。",errorServerInterrupted:"网络请求被中断。请检查服务器地址和当前网络。",errorInvalidServerResponse:"服务器返回格式不正确。请确认地址指向有思自托管同步服务。",errorInvalidServerEvents:"服务器事件接口返回格式不正确。",errorInvalidServerStatus:"服务器状态接口返回格式不正确。",errorNoServerBackup:"没有找到可恢复的备份包。",errorServerOutdated:"自托管同步服务版本过旧。当前协议 v{current}，需要 v{required}。",errorUnappliedServerChanges:"有 {count} 条服务器变化暂时无法应用，建议从服务器备份恢复本机。",errorWorkoutEmptySessionActionRequired:"请先添加动作",backupShareTitle:"导出有思备份包",backupShareSubject:"有思备份包",backupShareText:"这是有思备份包。你可以将它保存到 iCloud Drive、文件 App 或其他位置，需要时再从文件恢复。",yoursVaultName:"Yours Vault",privacyPolicy:"隐私政策",privacyConsentTitle:"有思（Yours）隐私政策",privacyConsentMessage:"有思采用本地优先的数据策略。训练数据默认保存在你的设备上。",privacyPolicyUpdatedAt:"更新日期：2026-07-11",privacyPolicyDataTitle:"我们处理哪些信息",privacyPolicyDataBody:`有思默认不要求注册账号，也不主动收集姓名、手机号、邮箱、定位或通讯录。

你在应用中填写的训练计划、动作、训练记录、重量、次数、时长和备注，仅用于提供训练记录与统计功能。`,privacyPolicyStorageTitle:"训练数据保存在哪里",privacyPolicyStorageBody:`训练计划、动作、训练记录和应用设置默认保存在应用本地存储中。

本机备份包同样保存在应用的本地目录中。你主动执行恢复时，可以通过系统文件选择器读取已有的有思备份包。`,privacyPolicySyncTitle:"网络与同步",privacyPolicySyncBody:`有思不提供或运营用于接收、存储训练数据的服务器，也不会将训练数据发送给有思。

只有在你主动配置并使用自托管同步服务器时，应用才会通过网络向该服务器上传或下载训练数据、同步事件和备份快照。服务器地址、访问令牌及服务器中的数据由你或服务器管理者负责保管。`,privacyPolicyPhotosTitle:"照片权限与分享海报",privacyPolicyPhotosBody:"只有在你主动保存训练分享海报时，有思才会请求系统照片写入权限。应用不会读取你的照片库，也不会在后台上传海报。",privacyPolicyBackupTitle:"数据备份与恢复",privacyPolicyBackupBody:"备份文件可能包含训练计划、动作、记录和备注。恢复前，应用会在本地创建安全快照，以降低误操作造成的数据损失风险。请妥善保管备份文件和自托管服务器凭据。",privacyPolicyDeletionTitle:"数据删除",privacyPolicyDeletionBody:`你可以通过以下方式删除有思中的数据：

• 在应用内删除训练计划、训练记录或自定义动作。
• 卸载有思应用，删除该应用保存在设备本地的数据。
• 删除应用本地目录或其他位置中由你保管的备份文件。

第三方位置中的备份，需要到对应位置删除。`,privacyPolicyChildrenTitle:"儿童隐私",privacyPolicyChildrenBody:"未成年人请在监护人指导下使用训练功能。",privacyPolicyThirdPartyTitle:"第三方服务",privacyPolicyThirdPartyBody:"App Store、AppGallery、GitHub Releases、Cloudflare 等分发或托管平台会按照各自的隐私政策处理访问、下载或必要的服务日志。有思无法控制这些平台独立进行的处理。",privacyPolicyContactTitle:"联系我们",privacyPolicyContactBody:"如对本政策或个人信息处理有疑问，请发送邮件至 mail@yours-app.uk。",privacyPolicyUpdatesTitle:"政策更新",privacyPolicyUpdatesBody:"当功能或数据处理方式发生变化时，我们会更新本政策及更新日期。需要重新取得同意时，应用会再次展示隐私政策确认页。",privacyConsentAgree:"同意并继续",privacyConsentDecline:"不同意并退出",privacyInitializationFailed:"应用初始化失败，请重试。",commonRetry:"重试",workoutRestSkipShort:"跳过",workoutLessRest15:"少休息 15 秒",workoutMoreRest15:"多休息 15 秒",workoutRestDoneToast:"休息结束，该做下一组了",workoutRestBubble:"休息 {time}",workoutRestBubbleOver:"该练了",workoutCompleteSetAction:"完成第 {set} 组",workoutUpdateSetAction:"更新第 {set} 组",workoutSetUpdated:"第 {set} 组已更新",workoutSetOfTotal:"/ {total} 组",workoutScrubberTip:"{exercise} · 第 {set} 组",workoutScrubberSemantic:"组别进度滑块",workoutEditRest:"调整组间休息",workoutEditNote:"编辑备注",workoutAddNote:"添加备注",workoutUnitReps:"次",profileCompanionPrefix:"有思陪你记录了",profileDaysUnit:"天",profileSinceDate:"从 {date} 开始",profileVolumeTitle:"训练量",profileRangeDay:"日",profileRangeWeek:"周",profileRangeMonth:"月",profileRangeYear:"年",navMainTabsLabel:"主导航",profileVolumeRangeLabel:"时间范围",profileSkillsTitle:"有思技能",profileBackedUpAt:"{time} 已备份",settingsAppearanceSystem:"系统",aboutVersionLine:"版本 {version} · 开源 · 本地优先",aboutOpenSourceLocal:"开源 · 本地优先",aboutWebsiteTitle:"官网",aboutGithubTitle:"GitHub",aboutUpdateChecking:"检查中",aboutUpdateLatest:"已是最新",aboutUpdateNewVersion:"有新版本 {version}",aboutUpdateFailed:"检查失败",aboutLinkOpenFailed:"打不开",exerciseSearchOrCreateHint:"搜索或新建",exerciseCreateInline:"新建「{name}」",exerciseUncategorized:"未分类",exerciseHoldToDelete:"按住删除",exerciseDeleteDialogTitle:"删除动作",exerciseDeleteDialogMessage:"确定要删除「{name}」吗？",exerciseBodyPartHint:"部位",exerciseEquipmentHint:"器械",exerciseOptionalLabel:"可选",exerciseDescriptionPlaceholder:"简短说明，比如动作要点",exerciseNamePlaceholder:"动作名称",exerciseAddCustomChip:"其他",dataLastBackupLabel:"上次备份",dataNoBackupYet:"还没有备份",dataBackupAndShare:"备份并分享",dataCreateBackupOnly:"创建备份",dataSaveToICloud:"存到 iCloud",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud 未登录",dataICloudUnavailable:"iCloud 不可用",dataBackupPlaintextNote:"备份文件没有加密，别公开分享。",dataBackupAndroidPlaintextNote:"备份文件没有加密，别公开分享。可在 Documents/有思/backups 中查看。",dataRestoreFromBackup:"从备份恢复",dataVaultExportedAt:"{time} 导出",dataVaultNotExported:"尚未导出",dataVaultExportBtn:"导出",dataVaultImportBtn:"导入 inbox",dataServerUnconfigured:"未设置",dataServerPendingCount:"条待同步",dataServerAllSynced:"全部已同步",dataServerSyncNow:"立即同步",dataServerSettingsTooltip:"服务器设置",dataServerLatestSnapshot:"最近快照 {time}",dataServerNoSnapshot:"服务器上还没有快照",restoreSourceTitle:"从哪里恢复",restoreSourceFile:"文件",restoreSourceFileSub:"选一个有思备份",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"最近一份 {time}",restoreSourceICloudPick:"选一个 iCloud 里的备份",restoreConfirmTitle:"恢复这一份？",restoreDefaultLabel:"有思备份",restoreServerSnapshotLabel:"服务器快照",restoreConfirmWarn:"本机现在的数据会被它替换。替换之前，会先自动另存一份。",restoreHoldAction:"按住恢复",restoreInProgress:"正在恢复…",restoreDoneTitle:"已恢复",restoreDoneSafety:"原来的数据另存为「{name}」",restoreDoneOk:"好",serverFieldUrl:"地址",serverFieldApiKey:"API 密钥",serverFieldOptional:"可以不填",serverFieldApiKeyHint:"留空就不发送",serverTestBtn:"测试连接",serverTestAvailable:"可用 · {count} 条记录",serverTestFailed:"连不上",serverCopyDiagnostics:"复制诊断",serverCopied:"已复制",serverClearBtn:"清空",serverShowKeyTooltip:"显示密钥",serverHideKeyTooltip:"隐藏密钥",skillsTitle:"有思技能",skillsLead:"让 AI 分析训练记录、编排计划或补充动作。",skillsSec1Sub:"能做什么",skillsSec2Sub:"怎么用",skillsCap1Title:"制定计划",skillsCap1Desc:"把目标、时间和器械，变成一份能直接导入的训练计划。",skillsCap2Title:"调整计划",skillsCap2Desc:"改现有的计划，练过的记录一条不动。",skillsCap3Title:"扩展动作库",skillsCap3Desc:"计划里用到、库里没有的动作，顺手补上。",skillsCap4Title:"分析训练记录",skillsCap4Desc:"读你导出的记录，力量组和跑步、拉伸分开算。",skillsCap5Title:"排下一个周期",skillsCap5Desc:"照着你实际练过的样子，安排接下来几周。",skillsFineNote:"它只往 inbox/ 里放文件，导入前会先自己检查一遍。导不导入，由你在有思里决定。",skillsStep1Title:"安装",skillsStep1DescPrefix:"把 YoursVault 里的 ",skillsStep1DescSuffix:" 放进你 AI 工具的技能目录。只需一次。",skillsStep1Action:"复制链接",skillsStep1Status:"链接已复制",skillsStep2Title:"训练数据",skillsStep2Desc:"把训练数据导出到 Vault。",skillsStep2Action:"导出",skillsStep2Status:"{when} 导出",skillsStep3Title:"发给 AI 的提示词",skillsStep3Desc:"把这句话发给它，后半句可以改。",skillsStep3Action:"复制",skillsStep3Status:"已复制",skillsStep4Title:"AI 生成的内容",skillsStep4Desc:"确认后再从 inbox/ 导入。",skillsStep4Action:"导入",skillsPromptPrefix:"用 ",skillsPromptMiddle:" 处理我的 Yours Vault。",skillsPromptEnd:"。",skillsPresetCycle:"排周期",skillsPresetLib:"补动作",skillsPresetBench:"看卧推",skillsPresetCycleText:"根据我最近 8 周的记录，安排下一个 4 周周期，每周练 4 天",skillsPresetLibText:"把我健身房能做的动作补进动作库：史密斯机、龙门架、哑铃到 30 kg",skillsPresetBenchText:"看看我近三个月的杠铃卧推是不是停滞了，下个月怎么调",skillsJustNow:"刚刚",aboutBrandTitle:"有思 Yours"},en:{appName:"Yours",tabHome:"Home",tabPlan:"Plans",tabExercises:"Exercises",tabProfile:"Profile",commonCancel:"Cancel",commonDelete:"Delete",commonEdit:"Edit",commonSave:"Save",commonAdd:"Add",commonRestore:"Restore",commonUnknownError:"Unknown error",language:"Language",languageSystem:"System",aboutYours:"About Yours",planTitle:"Training Plans",planCreate:"New",planNewName:"New Training Plan",planActive:"Active",planArchived:"Archived",planArchive:"Archive",planRestoreActive:"Restore",planNoActive:"No training plans yet.",planNoArchived:"No archived training plans.",planCount:"{count} plans · Local first",planDeleteTitle:"Delete Training Plan",planDeleteMessage:"Delete “{name}”? This change takes effect locally first and will be added to the sync queue.",planLocalSaveFailed:"Could not save the local training plan: {error}",planDaySelection:"Choose Training Day",planSummary:"{weeks} weeks · {days} days per week",planScheduledDays:"{summary} · {count} scheduled days",planWeek:"Week {week}",planMarkWeekComplete:"Mark as complete",planUnmarkWeekComplete:"Remove completion mark",planNoActions:"No exercises scheduled. Tap to add.",planRestoreArchivedTitle:"Restore this plan?",planRestoreArchivedMessage:"An archived plan must be restored before you can start a workout.",planDatabaseInitFailed:"Could not initialize the local training database: {error}",planEditTitle:"Edit Training Plan",planName:"Plan Name",planCycle:"Training Cycle",planWeeksSuffix:" weeks  (1–12)",planDaysPerWeek:"Days per Week",planDaysSuffix:" days  (1–7)",planArrangement:"Exercise Schedule",planDayTitle:"Week {week} · D{day}",planDayName:"Training Day Name",planAddExercise:"Add Exercise",planActionList:"Exercises ({count})",planNoExerciseHint:"No exercises yet. Tap Add Exercise to choose from the library.",planRemove:"Remove",planSetSuffix:"sets",planRepSuffix:"reps",planRest:"Rest",planDuration:"Duration",planWeight:"Weight",planNoteHint:"Note, such as RIR 2, 6–8 reps, or slow eccentric",planAddFromLibrary:"Add from Exercise Library",planSelectedCount:"{count} selected",planSearchLibrary:"Search local exercise library",planNoMatchingExercise:"No matching exercises. Add one in the Exercise Library first.",planAdded:"Added",workoutEndTitle:"End workout?",workoutEndIncomplete:"Saved workout data will be kept. You can add a note for this session.",workoutEndEmpty:"No sets have been saved. Confirm to close workout mode.",workoutPostNote:"Post-workout note",workoutPostNoteHint:"For example: shoulder discomfort, skipped lateral raises",workoutEnd:"End Workout",workoutTimer:"Workout Timer",workoutSummary:"Workout Summary",workoutElapsed:"Time",workoutRestSeconds:"Rest s",workoutRest:"Rest",workoutWeight:"Weight",workoutUnitKg:"kg",workoutUnitSeconds:"s",workoutUndoSet:"Undo Current Set",workoutComplete:"Workout Complete",workoutFinishSave:"End and Save Workout",workoutNote:"Note",workoutTrainingNote:"Workout Note",workoutSavedBackup:"Workout saved and backed up automatically: {name}",workoutSavedBackupFailed:"Workout saved, but automatic backup failed: {error}",workoutSetUndone:"Current set record undone",workoutTimerStartFailed:"Workout timer failed to start: {error}",workoutNoActions:"This training plan has no exercises yet. Edit the plan and add exercises first.",workoutUndoLastReturnLog:"Undo last set and return to logging",homeMonthTitle:"{month}/{year}",homeWeekdays:"Mon,Tue,Wed,Thu,Fri,Sat,Sun",homeIncomplete:"Incomplete",homeDefaultRecordName:"Workout Record",homeDefaultIncompleteRecordName:"Incomplete Workout",moodGreat:"Great",moodGood:"Good",moodMeh:"Okay",moodTired:"Tired",moodSore:"Sore",homeToday:"Today",homeRest:"Rest",homeInProgress:"In progress",homeMetricSetsUnit:"sets",homeMetricItemsUnit:"items",homeMetricMinutesUnit:"min",homeDateMonthDayWeekday:"{month}/{day} · {weekday}",homeMoodSemantics:"Mood: {mood}",homeTrainedSemantics:"Trained",homeSelectedSemantics:"Selected",homeRecordUpdated:"Workout record updated",homeSaveFailed:"Could not save: {error}",homeDeleteSessionTitle:"Delete this workout record?",homeDeleteSessionMessage:"Delete the workout record at {time} and its {count} sets? This change will be added to the server sync queue.",homeSessionDeleted:"Workout record deleted",homeDeleteFailed:"Could not delete: {error}",homeWorkoutRecordTitle:"Workout Records · {month}/{day}",homeSaving:"Saving...",homeNoSetRecords:"No workout sets are available for this day.",homeRecordCount:"{count} set records",homeStartedAt:"Started at {time}",homeSets:"Sets",homeReps:"Reps",homeWeightKg:"Weight kg",homeDashboardSettings:"Dashboard Settings",homeCalendar:"Calendar",commonDone:"Done",sharePosterCreate:"Create Poster",sharePosterSaving:"Saving",sharePosterSaveFailed:"Save failed: {error}",sharePosterRenderFailed:"Could not render the workout poster.",sharePosterPhotoFailed:"Could not choose photo: {error}",sharePosterWorkoutName:"Workout Name",sharePosterDate:"Date",sharePosterDuration:"Duration",sharePosterExerciseCount:"Exercises",sharePosterSetCount:"Sets",sharePosterTotalVolume:"Volume",sharePosterNote:"Training Note",sharePosterBrand:"Yours Mark",sharePosterBrandPill:"Yours",sharePosterExercisesUnit:"ex",sharePosterChangePhoto:"Change",sharePosterSaveShort:"Save",sharePosterDateLabel:"{weekday}, {month}/{day}/{year}",sharePosterMoveTopLeft:"Move to top-left",sharePosterMoveTopRight:"Move to top-right",sharePosterMoveBottomLeft:"Move to bottom-left",sharePosterMoveBottomRight:"Move to bottom-right",sharePosterFreeRecord:"Free",sharePosterBackSemantics:"Close share poster",sharePosterSaveSemantics:"Save to Photos",sharePosterSavedSemantics:"Saved to Photos",sharePosterSaveNeedPhoto:"Choose a photo first",sharePosterPosterIndex:"{label} poster ({index} of {total})",sharePosterKindDate:"Calendar",sharePosterKindMood:"Mood",sharePosterKindPhoto:"Photo",sharePosterHideElement:"Hide element",sharePosterRestoreElement:"Restore {label}",exerciseLibrary:"Exercise Library",profileTitle:"Profile",dataManagement:"Data Management",profileBackupPlaintextWarning:"Backup files contain training data. Store them carefully and do not share them publicly.",profileICloudSignedOut:"This device is not signed in to iCloud, or iCloud Drive is disabled.",profileICloudContainerUnavailable:"No iCloud data directory is available. Check iCloud Drive and the App ID configuration.",profileICloudUnsupported:"iCloud Drive is not supported on this platform.",profileICloudUnknown:"iCloud Drive status is unknown.",profileCheckUpdates:"Check for Updates",serverSync:"Server Sync",notCategorized:"Uncategorized",all:"All",exerciseAdd:"Add Exercise",exerciseEmpty:"Your local exercise library is empty. Tap Add to create an exercise.",exerciseName:"Name",exerciseDescription:"Description",profileVaultExportSummary:"Yours Vault exported: {plans} plans, {workouts} workout records, {exercises} exercises.",profileVaultExportAndroidSummary:"Yours Vault exported: {plans} plans, {workouts} workout records, {exercises} exercises. Public Documents will sync in the background.",profileVaultExportFailed:"Yours Vault export failed: {error}",profileVaultImportSummary:"Imported {plans} plans and {exercises} exercises from inbox{skipped}.",profileSkippedFiles:", skipped {count} files",profileVaultImportFailed:"Yours Vault import failed: {error}",profileVaultImportArchiveFailed:"{count} imported files could not be archived and may appear again",profileVaultImportNoFiles:"No importable inbox files were found in {sources}.",profileVaultImportSourcesUnavailable:"Unavailable: {sources}.",profileBackupCreated:"Backup package created: {name}",profileBackupShareTimedOut:"Backup created; please confirm the file exists in the selected location.",profileBackupFailed:"Backup failed: {error}",profileBackupExportedICloud:"Backup exported to iCloud Drive: {name}",profileICloudExportFailed:"iCloud Drive export failed: {error}",profileServerAddressSaved:"Server backup address saved.",profileServerAddressCleared:"Server backup address cleared.",profileConfigureServerFirst:"Configure the server backup address first.",profileServerSyncFailed:"Server sync failed: {error}",profileServerSyncComplete:"Server sync complete.",profileServerAlreadyLatest:"Already up to date. Server snapshot refreshed.",profileServerSyncSummary:"Uploaded {uploaded} changes, pulled {downloaded} server events, and applied {applied} events.",profileNormalSyncFailedMessage:`Normal sync failed: {error}

You can try restoring this device from the server backup. Yours will create a local safety snapshot first.`,profileRestoreComplete:"Restore complete",profileDatabasePreparing:"The database was just restored and is preparing its connection. Try again shortly.",profileServerReturnedHtml:"The server returned a web page. Check that the address points to the Yours backup server.",profileTargetServer:"target server",planRecordModeStandard:"Standard",planRecordModeFree:"Free",workoutRecordMode:"Record Mode",workoutReplaceExercise:"Replace This Exercise",workoutChooseExercise:"Choose",workoutExerciseReplaced:"Replaced {from} with {to}",workoutCompleteFreeRecord:"Complete Item",workoutUndoFreeRecord:"Undo Item Record",workoutActivityElapsed:"Item Time",workoutSavedLocal:"Workout saved locally.",workoutCompletedMixedSummary:"Completed {exercises} exercises · {sets} sets · {freeRecords} free items",homeActivityRecordCount:"{count} activity records",settingsTitle:"Settings",appearanceTitle:"Appearance",themeLight:"Light",themeDark:"Dark",errorBackupMissing:"The backup package does not exist.",errorBackupEmpty:"The server returned an empty backup package.",errorInvalidBackup:"The selected file is not a valid Yours backup package.",errorBackupManifestMissing:"The backup package is missing manifest.json, so its format cannot be verified.",errorBackupDatabaseMissing:"The backup package is missing required database files.",errorInvalidServerAddress:"The server address is invalid. Use a format such as https://example.com.",errorServerTimeout:"The network request timed out. Check the server address, HTTPS, and current network.",errorServerTls:"The HTTPS handshake failed. Check the domain, certificate, and current network.",errorServerUnreachable:"Could not connect to the server. Check the address, port, HTTPS, and reverse proxy.",errorServerInterrupted:"The network request was interrupted. Check the server address and current network.",errorInvalidServerResponse:"The server response is invalid. Confirm the address points to the Yours self-hosted sync service.",errorInvalidServerEvents:"The server events response is invalid.",errorInvalidServerStatus:"The server status response is invalid.",errorNoServerBackup:"No restorable backup package was found.",errorServerOutdated:"The self-hosted sync service is outdated. Current protocol v{current}; required v{required}.",errorUnappliedServerChanges:"{count} server changes could not be applied. Restore this device from the server backup.",errorWorkoutEmptySessionActionRequired:"Add an exercise first",backupShareTitle:"Export Yours Backup",backupShareSubject:"Yours Backup",backupShareText:"This is a Yours backup package. Save it to iCloud Drive, Files, or another location, then restore it from a file when needed.",yoursVaultName:"Yours Vault",privacyPolicy:"Privacy Policy",privacyConsentTitle:"Yours Privacy Policy",privacyConsentMessage:"Yours uses a local-first data strategy. Workout data is stored on your device by default.",privacyPolicyUpdatedAt:"Updated: July 11, 2026",privacyPolicyDataTitle:"Information we process",privacyPolicyDataBody:`Yours does not require an account by default and does not actively collect your name, phone number, email address, location, or contacts.

Workout plans, exercises, workout records, weights, repetitions, durations, and notes that you enter in the app are used only to provide workout logging and statistics.`,privacyPolicyStorageTitle:"Where workout data is stored",privacyPolicyStorageBody:`Workout plans, exercises, workout records, and app settings are stored in the app's local storage by default.

Local backup packages are also stored in the app's local directory. When you choose to restore, the system file picker can read an existing Yours backup package.`,privacyPolicySyncTitle:"Network and sync",privacyPolicySyncBody:`Yours does not provide or operate a server that receives or stores workout data, and it does not send workout data to Yours.

Only when you configure and use a self-hosted sync server will the app upload or download workout data, sync events, and backup snapshots to or from that server. You or the server administrator are responsible for safeguarding the server address, access token, and data on the server.`,privacyPolicyPhotosTitle:"Photo permission and share posters",privacyPolicyPhotosBody:"Yours requests photo write permission only when you choose to save a workout share poster. The app does not read your photo library or upload posters in the background.",privacyPolicyBackupTitle:"Backup and restore",privacyPolicyBackupBody:"Backup files may contain workout plans, exercises, records, and notes. Before restoring, the app creates a local safety snapshot to reduce the risk of data loss from mistakes. Keep backup files and self-hosted server credentials secure.",privacyPolicyDeletionTitle:"Deleting data",privacyPolicyDeletionBody:`You can delete data from Yours in the following ways:

• Delete workout plans, workout records, or custom exercises in the app.
• Uninstall Yours to delete data stored by the app locally on the device.
• Delete backup files that you keep in the app's local directory or elsewhere.

Backups in third-party locations must be deleted from those locations.`,privacyPolicyChildrenTitle:"Children's privacy",privacyPolicyChildrenBody:"Minors should use workout features with guidance from a parent or guardian.",privacyPolicyThirdPartyTitle:"Third-party services",privacyPolicyThirdPartyBody:"Distribution or hosting platforms such as the App Store, AppGallery, GitHub Releases, and Cloudflare process access, download, or necessary service logs under their own privacy policies. Yours does not control processing performed independently by these platforms.",privacyPolicyContactTitle:"Contact us",privacyPolicyContactBody:"For questions about this policy or personal information processing, email mail@yours-app.uk.",privacyPolicyUpdatesTitle:"Policy updates",privacyPolicyUpdatesBody:"When features or data processing change, we will update this policy and its update date. When renewed consent is required, the app will display the Privacy Policy confirmation again.",privacyConsentAgree:"Agree and Continue",privacyConsentDecline:"Decline and Exit",privacyInitializationFailed:"The app could not initialize. Try again.",commonRetry:"Retry",workoutRestSkipShort:"Skip",workoutLessRest15:"15s less rest",workoutMoreRest15:"15s more rest",workoutRestDoneToast:"Rest complete — next set",workoutRestBubble:"Rest {time}",workoutRestBubbleOver:"Ready",workoutCompleteSetAction:"Complete Set {set}",workoutUpdateSetAction:"Update Set {set}",workoutSetUpdated:"Set {set} updated",workoutSetOfTotal:"/ {total}",workoutScrubberTip:"{exercise} · Set {set}",workoutScrubberSemantic:"Set progress scrubber",workoutEditRest:"Edit rest time",workoutEditNote:"Edit note",workoutAddNote:"Add note",workoutUnitReps:"reps",profileCompanionPrefix:"Training with Yours",profileDaysUnit:"days",profileSinceDate:"Since {date}",profileVolumeTitle:"Volume",profileRangeDay:"Day",profileRangeWeek:"Week",profileRangeMonth:"Month",profileRangeYear:"Year",navMainTabsLabel:"Main navigation",profileVolumeRangeLabel:"Time range",profileSkillsTitle:"Yours Skills",profileBackedUpAt:"Backed up {time}",settingsAppearanceSystem:"System",aboutVersionLine:"v{version} · Open source · Local-first",aboutOpenSourceLocal:"Open source · Local-first",aboutWebsiteTitle:"Website",aboutGithubTitle:"GitHub",aboutUpdateChecking:"Checking",aboutUpdateLatest:"Up to date",aboutUpdateNewVersion:"New v{version}",aboutUpdateFailed:"Check failed",aboutLinkOpenFailed:"Can't open",exerciseSearchOrCreateHint:"Search or create",exerciseCreateInline:'Create "{name}"',exerciseUncategorized:"Uncategorized",exerciseHoldToDelete:"Hold to delete",exerciseDeleteDialogTitle:"Delete Exercise",exerciseDeleteDialogMessage:'Delete "{name}"?',exerciseBodyPartHint:"Body part",exerciseEquipmentHint:"Equipment",exerciseOptionalLabel:"Optional",exerciseDescriptionPlaceholder:"Short notes or form cues",exerciseNamePlaceholder:"Exercise name",exerciseAddCustomChip:"Other",dataLastBackupLabel:"Last Backup",dataNoBackupYet:"No backups yet",dataBackupAndShare:"Backup & Share",dataCreateBackupOnly:"Create Backup",dataSaveToICloud:"Save to iCloud",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud signed out",dataICloudUnavailable:"iCloud unavailable",dataBackupPlaintextNote:"Backups aren't encrypted; don't share publicly.",dataBackupAndroidPlaintextNote:"Backups aren't encrypted; don't share publicly. Saved under Documents/有思/backups.",dataRestoreFromBackup:"Restore from Backup",dataVaultExportedAt:"Exported {time}",dataVaultNotExported:"Not exported",dataVaultExportBtn:"Export",dataVaultImportBtn:"Import inbox",dataServerUnconfigured:"Not set",dataServerPendingCount:"pending",dataServerAllSynced:"All synced",dataServerSyncNow:"Sync Now",dataServerSettingsTooltip:"Server settings",dataServerLatestSnapshot:"Latest snapshot {time}",dataServerNoSnapshot:"No snapshot on server yet",restoreSourceTitle:"Restore from",restoreSourceFile:"File",restoreSourceFileSub:"Pick a Yours backup",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"Latest {time}",restoreSourceICloudPick:"Pick a backup in iCloud",restoreConfirmTitle:"Restore this backup?",restoreDefaultLabel:"Yours Backup",restoreServerSnapshotLabel:"Server Snapshot",restoreConfirmWarn:"Current data on this device will be replaced. A safety backup will be saved first.",restoreHoldAction:"Hold to Restore",restoreInProgress:"Restoring…",restoreDoneTitle:"Restored",restoreDoneSafety:'Previous data saved as "{name}"',restoreDoneOk:"Done",serverFieldUrl:"Address",serverFieldApiKey:"API Key",serverFieldOptional:"Optional",serverFieldApiKeyHint:"Leave blank to omit",serverTestBtn:"Test Connection",serverTestAvailable:"Available · {count} events",serverTestFailed:"Can't connect",serverCopyDiagnostics:"Copy Diagnostics",serverCopied:"Copied",serverClearBtn:"Clear",serverShowKeyTooltip:"Show key",serverHideKeyTooltip:"Hide key",skillsTitle:"Yours Skills",skillsLead:"Use AI to review workouts, plan training or add exercises.",skillsSec1Sub:"Capabilities",skillsSec2Sub:"Workflow",skillsCap1Title:"Build a Plan",skillsCap1Desc:"Turn goals, schedule, and equipment into an importable plan.",skillsCap2Title:"Adjust a Plan",skillsCap2Desc:"Modify existing plans without touching logged workouts.",skillsCap3Title:"Expand Library",skillsCap3Desc:"Automatically add missing exercises referenced by a plan.",skillsCap4Title:"Analyze Logs",skillsCap4Desc:"Read exported logs, separating strength sets from cardio and mobility.",skillsCap5Title:"Plan Next Block",skillsCap5Desc:"Schedule the upcoming weeks based on what you actually trained.",skillsFineNote:"It only writes files into inbox/ and validates them first. You always decide whether to import inside Yours.",skillsStep1Title:"Install",skillsStep1DescPrefix:"Place ",skillsStep1DescSuffix:" from YoursVault into your AI tool's skills folder. Once only.",skillsStep1Action:"Copy link",skillsStep1Status:"Link copied",skillsStep2Title:"Training data",skillsStep2Desc:"Export training data to Vault.",skillsStep2Action:"Export",skillsStep2Status:"Exported {when}",skillsStep3Title:"Prompt for AI",skillsStep3Desc:"Send this prompt—edit the second half as you like.",skillsStep3Action:"Copy",skillsStep3Status:"Copied",skillsStep4Title:"AI results",skillsStep4Desc:"Review the files in inbox/ before importing.",skillsStep4Action:"Import",skillsPromptPrefix:"Use ",skillsPromptMiddle:" on my Yours Vault. ",skillsPromptEnd:".",skillsPresetCycle:"Next cycle",skillsPresetLib:"Add exercises",skillsPresetBench:"Check bench",skillsPresetCycleText:"Based on my last 8 weeks of logs, plan the next 4-week block, 4 days per week",skillsPresetLibText:"Add exercises available at my gym to the library: Smith machine, cable crossover, dumbbells up to 30 kg",skillsPresetBenchText:"Check if my barbell bench press has plateaued over the past 3 months and how to adjust next month",skillsJustNow:"Just now",aboutBrandTitle:"Yours"},ja:{appName:"Yours",tabHome:"ホーム",tabPlan:"プラン",tabExercises:"種目",tabProfile:"ユーザー",commonCancel:"キャンセル",commonDelete:"削除",commonEdit:"編集",commonSave:"保存",commonAdd:"追加",commonRestore:"復元",commonUnknownError:"不明なエラー",language:"言語",languageSystem:"システム",aboutYours:"Yoursについて",planTitle:"トレーニングプラン",planCreate:"新規",planNewName:"新しいトレーニングプラン",planActive:"アクティブ",planArchived:"アーカイブ済み",planArchive:"アーカイブ",planRestoreActive:"復元",planNoActive:"トレーニングプランはまだありません。",planNoArchived:"アーカイブ済みのトレーニングプランはありません。",planCount:"{count} プラン · ローカルファースト",planDeleteTitle:"トレーニングプランを削除",planDeleteMessage:"「{name}」を削除しますか?この変更は最初にローカルで有効になり、同期キューに追加されます。",planLocalSaveFailed:"ローカル トレーニング プランを保存できませんでした: {error}",planDaySelection:"トレーニング日を選択してください",planSummary:"{weeks} 週 · {days} 日/週",planScheduledDays:"{summary}・{count}予定日",planWeek:"週 {week}",planMarkWeekComplete:"完了としてマークする",planUnmarkWeekComplete:"完了マークを削除する",planNoActions:"エクササイズはまだありません。タップして追加してください。",planRestoreArchivedTitle:"この計画を復元しますか?",planRestoreArchivedMessage:"ワークアウトを開始する前に、アーカイブされたプランを復元する必要があります。",planDatabaseInitFailed:"ローカル トレーニング データベースを初期化できませんでした: {error}",planEditTitle:"トレーニングプランを編集",planName:"プラン名",planCycle:"トレーニングサイクル",planWeeksSuffix:"週 (1 ～ 12)",planDaysPerWeek:"週あたりの日数",planDaysSuffix:"日 (1 ～ 7)",planArrangement:"運動スケジュール",planDayTitle:"週 {week} · D{day}",planDayName:"トレーニング日の名前",planAddExercise:"エクササイズを追加",planActionList:"エクササイズ（{count}）",planNoExerciseHint:"エクササイズはまだありません。「エクササイズを追加」をタップしてライブラリから選択してください。",planRemove:"削除",planSetSuffix:"セット",planRepSuffix:"回",planRest:"休憩",planDuration:"継続時間",planWeight:"重量",planNoteHint:"RIR 2、6 ～ 8 レップ、またはスローエキセントリックなどの注意事項",planAddFromLibrary:"エクササイズライブラリから追加",planSelectedCount:"{count} が選択されました",planSearchLibrary:"ローカルのエクササイズライブラリを検索",planNoMatchingExercise:"一致するエクササイズがありません。先にライブラリへ追加してください。",planAdded:"追加済み",workoutEndTitle:"トレーニングを終了しますか?",workoutEndIncomplete:"保存済みのトレーニングデータは保持されます。このセッションのメモを追加できます。",workoutEndEmpty:"セットは保存されていません。ワークアウトモードを閉じることを確認します。",workoutPostNote:"トレーニング後のメモ",workoutPostNoteHint:"例: 肩の不快感、横上げのスキップ",workoutEnd:"ワークアウトを終了する",workoutTimer:"ワークアウトタイマー",workoutSummary:"ワークアウトの概要",workoutElapsed:"時間",workoutRestSeconds:"休息",workoutRest:"休息",workoutWeight:"重量",workoutUnitKg:"kg",workoutUnitSeconds:"秒",workoutUndoSet:"現在のセットを元に戻す",workoutComplete:"ワークアウト完了",workoutFinishSave:"ワークアウトを終了して保存する",workoutNote:"メモ",workoutTrainingNote:"トレーニングノート",workoutSavedBackup:"ワークアウトが自動的に保存およびバックアップされました: {name}",workoutSavedBackupFailed:"ワークアウトは保存されましたが、自動バックアップに失敗しました: {error}",workoutSetUndone:"現在のセット記録を取り消しました",workoutTimerStartFailed:"ワークアウトタイマーを開始できませんでした: {error}",workoutNoActions:"このトレーニングプランにはエクササイズがありません。先にプランを編集して追加してください。",workoutUndoLastReturnLog:"最後の設定を元に戻してログ記録に戻ります",homeMonthTitle:"{month}/{year}",homeWeekdays:"月、火、水、木、金、土、日",homeIncomplete:"未完了",homeDefaultRecordName:"トレーニング記録",homeDefaultIncompleteRecordName:"未完了のトレーニング",moodGreat:"最高",moodGood:"ちょうどいい",moodMeh:"まあまあ",moodTired:"疲れた",moodSore:"不調",homeToday:"今日",homeRest:"休息",homeInProgress:"トレーニング中",homeMetricSetsUnit:"セット",homeMetricItemsUnit:"件",homeMetricMinutesUnit:"分",homeDateMonthDayWeekday:"{month}月{day}日 ({weekday})",homeMoodSemantics:"調子：{mood}",homeTrainedSemantics:"記録あり",homeSelectedSemantics:"選択中",homeRecordUpdated:"トレーニング記録を更新しました",homeSaveFailed:"保存できませんでした: {error}",homeDeleteSessionTitle:"このワークアウト記録を削除しますか?",homeDeleteSessionMessage:"{time} のワークアウト レコードとその {count} セットを削除しますか?この変更はサーバー同期キューに追加されます。",homeSessionDeleted:"トレーニング記録が削除されました",homeDeleteFailed:"削除できませんでした: {error}",homeWorkoutRecordTitle:"ワークアウト記録 · {month}/{day}",homeSaving:"保存中...",homeNoSetRecords:"この日のセット記録はありません。",homeRecordCount:"{count} 件のセット記録",homeStartedAt:"{time} から開始",homeSets:"セット",homeReps:"回数",homeWeightKg:"重量kg",homeDashboardSettings:"ダッシュボードの設定",homeCalendar:"カレンダー",commonDone:"完了",sharePosterCreate:"ポスターを作成",sharePosterSaving:"保存中",sharePosterSaveFailed:"保存に失敗しました: {error}",sharePosterRenderFailed:"トレーニングポスターを生成できませんでした。",sharePosterPhotoFailed:"写真を選択できませんでした: {error}",sharePosterWorkoutName:"トレーニング名",sharePosterDate:"日付",sharePosterDuration:"合計時間",sharePosterExerciseCount:"種目数",sharePosterSetCount:"セット数",sharePosterTotalVolume:"総ボリューム",sharePosterNote:"トレーニングメモ",sharePosterBrand:"Yours 表示",sharePosterBrandPill:"Yours",sharePosterExercisesUnit:"種目",sharePosterChangePhoto:"変更",sharePosterSaveShort:"保存",sharePosterDateLabel:"{year}年{month}月{day}日 ({weekday})",sharePosterMoveTopLeft:"左上に移動",sharePosterMoveTopRight:"右上に移動",sharePosterMoveBottomLeft:"左下に移動",sharePosterMoveBottomRight:"右下に移動",sharePosterFreeRecord:"フリー",sharePosterBackSemantics:"共有ポスターを閉じる",sharePosterSaveSemantics:"写真に保存",sharePosterSavedSemantics:"写真に保存済み",sharePosterSaveNeedPhoto:"先に写真を選択してください",sharePosterPosterIndex:"{label}ポスター（{index}/{total}）",sharePosterKindDate:"カレンダー",sharePosterKindMood:"気分",sharePosterKindPhoto:"写真",sharePosterHideElement:"要素を非表示",sharePosterRestoreElement:"{label}を戻す",exerciseLibrary:"エクササイズ",profileTitle:"プロフィール",dataManagement:"データ管理",profileBackupPlaintextWarning:"バックアップファイルにはトレーニングデータが含まれます。大切に保管し、公開共有しないでください。",profileICloudSignedOut:"このデバイスは iCloud にサインインしていないか、iCloud Drive が無効になっています。",profileICloudContainerUnavailable:"使用可能な iCloud データ ディレクトリがありません。 iCloud DriveとApp IDの設定を確認してください。",profileICloudUnsupported:"iCloud Drive はこのプラットフォームではサポートされていません。",profileICloudUnknown:"iCloudドライブのステータスが不明です。",profileCheckUpdates:"アップデートをチェックする",serverSync:"サーバー同期",notCategorized:"未分類",all:"全て",exerciseAdd:"エクササイズを追加",exerciseEmpty:"ローカルのエクササイズ ライブラリが空です。 「追加」をタップしてエクササイズを作成します。",exerciseName:"名前",exerciseDescription:"説明",profileVaultExportSummary:"エクスポートされた Vault: {plans} プラン、{workouts} ワークアウト記録、{exercises} エクササイズ。",profileVaultExportAndroidSummary:"エクスポートされた Vault: {plans} プラン、{workouts} ワークアウト記録、{exercises} エクササイズ。公開 Documents はバックグラウンドで同期されます。",profileVaultExportFailed:"Vault のエクスポートに失敗しました: {error}",profileVaultImportSummary:"inboxからプラン{plans}件、エクササイズ{exercises}件をインポートしました{skipped}。",profileSkippedFiles:"、{count} ファイルをスキップしました",profileVaultImportFailed:"Vault のインポートに失敗しました: {error}",profileVaultImportArchiveFailed:"インポート済みの {count} ファイルをアーカイブできなかったため、再度表示される場合があります",profileVaultImportNoFiles:"{sources} にインポート可能な inbox ファイルはありません。",profileVaultImportSourcesUnavailable:"利用できません: {sources}。",profileBackupCreated:"作成されたバックアップ パッケージ: {name}",profileBackupShareTimedOut:"バックアップを作成しました。選択した場所にファイルがあることを確認してください。",profileBackupFailed:"バックアップに失敗しました: {error}",profileBackupExportedICloud:"iCloud Drive にエクスポートされたバックアップ: {name}",profileICloudExportFailed:"iCloud Drive のエクスポートに失敗しました: {error}",profileServerAddressSaved:"サーバーのバックアップアドレスが保存されました。",profileServerAddressCleared:"サーバーのバックアップアドレスがクリアされました。",profileConfigureServerFirst:"最初にサーバーのバックアップ アドレスを構成します。",profileServerSyncFailed:"サーバー同期に失敗しました: {error}",profileServerSyncComplete:"サーバーの同期が完了しました。",profileServerAlreadyLatest:"すでに最新です。サーバーのスナップショットが更新されました。",profileServerSyncSummary:"{uploaded} の変更をアップロードし、{downloaded} サーバー イベントをプルし、{applied} イベントを適用しました。",profileNormalSyncFailedMessage:`通常の同期に失敗しました: {error}

サーバーのバックアップからこのデバイスを復元してみてください。まずローカルの安全スナップショットを作成します。`,profileRestoreComplete:"復元が完了しました",profileDatabasePreparing:"データベースは復元されたばかりで、接続の準備中です。しばらくしてからもう一度お試しください。",profileServerReturnedHtml:"サーバーからWebページが返されました。アドレスがYoursバックアップサーバーを指しているか確認してください。",profileTargetServer:"ターゲットサーバー",planRecordModeStandard:"標準",planRecordModeFree:"フリー記録",workoutRecordMode:"記録モード",workoutReplaceExercise:"この種目を置き換える",workoutChooseExercise:"選択",workoutExerciseReplaced:"「{from}」を「{to}」に置き換えました",workoutCompleteFreeRecord:"この項目を完了",workoutUndoFreeRecord:"項目の記録を取り消す",workoutActivityElapsed:"項目の所要時間",workoutSavedLocal:"ワークアウトをローカルに保存しました。",workoutCompletedMixedSummary:"{exercises}種目 · {sets}セット · フリー項目{freeRecords}件を完了",homeActivityRecordCount:"アクティビティ記録{count}件",settingsTitle:"設定",appearanceTitle:"外観",themeLight:"ライト",themeDark:"ダーク",errorBackupMissing:"バックアップパッケージが存在しません。",errorBackupEmpty:"サーバーは空のバックアップ パッケージを返しました。",errorInvalidBackup:"選択したファイルは有効なバックアップ パッケージではありません。",errorBackupManifestMissing:"バックアップ パッケージには、manifest.json がないため、その形式を検証できません。",errorBackupDatabaseMissing:"バックアップ パッケージに必要なデータベース ファイルがありません。",errorInvalidServerAddress:"サーバーアドレスが無効です。 https://example.com などの形式を使用します。",errorServerTimeout:"ネットワーク要求がタイムアウトしました。サーバーアドレス、HTTPS、および現在のネットワークを確認してください。",errorServerTls:"HTTPS ハンドシェイクが失敗しました。ドメイン、証明書、現在のネットワークを確認してください。",errorServerUnreachable:"サーバーに接続できませんでした。アドレス、ポート、HTTPS、リバースプロキシを確認してください。",errorServerInterrupted:"ネットワーク要求が中断されました。サーバーアドレスと現在のネットワークを確認してください。",errorInvalidServerResponse:"サーバーの応答が無効です。アドレスが Yours セルフホステッド同期サービスを指していることを確認します。",errorInvalidServerEvents:"サーバー イベントの応答が無効です。",errorInvalidServerStatus:"サーバーステータス応答が無効です。",errorNoServerBackup:"復元可能なバックアップ パッケージが見つかりませんでした。",errorServerOutdated:"セルフホスト型同期サービスは時代遅れです。現在のプロトコル v{current}。 v{required} が必要です。",errorUnappliedServerChanges:"{count} サーバーの変更を適用できませんでした。このデバイスをサーバーのバックアップから復元します。",errorWorkoutEmptySessionActionRequired:"先に種目を追加してください",backupShareTitle:"Yoursバックアップをエクスポート",backupShareSubject:"Yoursバックアップ",backupShareText:"これはYoursのバックアップパッケージです。iCloud Drive、ファイル、または別の場所に保存し、必要なときにファイルから復元できます。",yoursVaultName:"Yours Vault",privacyPolicy:"プライバシーポリシー",privacyConsentTitle:"Yours プライバシーポリシー",privacyConsentMessage:"Yoursはローカルファーストのデータ方針を採用しています。トレーニングデータはデフォルトで端末に保存されます。",privacyPolicyUpdatedAt:"更新日：2026年7月11日",privacyPolicyDataTitle:"処理する情報",privacyPolicyDataBody:`Yoursはデフォルトでアカウント登録を必要とせず、氏名、電話番号、メールアドレス、位置情報、連絡先を積極的に収集しません。

アプリに入力したトレーニング計画、種目、記録、重量、回数、時間、メモは、トレーニング記録と統計機能を提供するためにのみ使用されます。`,privacyPolicyStorageTitle:"トレーニングデータの保存場所",privacyPolicyStorageBody:`トレーニング計画、種目、記録、アプリ設定は、デフォルトでアプリのローカルストレージに保存されます。

ローカルバックアップもアプリのローカルディレクトリに保存されます。復元を選択した場合、システムのファイル選択画面から既存のYoursバックアップを読み取れます。`,privacyPolicySyncTitle:"ネットワークと同期",privacyPolicySyncBody:`Yoursはトレーニングデータを受信または保存するサーバーを提供・運営せず、トレーニングデータをYoursに送信することもありません。

セルフホスト同期サーバーを自分で設定して使用した場合に限り、そのサーバーとの間でトレーニングデータ、同期イベント、バックアップスナップショットを送受信します。サーバーアドレス、アクセストークン、サーバー内のデータは、あなたまたはサーバー管理者が管理します。`,privacyPolicyPhotosTitle:"写真権限と共有ポスター",privacyPolicyPhotosBody:"トレーニング共有ポスターの保存を選択した場合に限り、写真への書き込み権限を要求します。写真ライブラリを読み取ったり、バックグラウンドでポスターをアップロードしたりすることはありません。",privacyPolicyBackupTitle:"バックアップと復元",privacyPolicyBackupBody:"バックアップにはトレーニング計画、種目、記録、メモが含まれる場合があります。復元前にローカルの安全スナップショットを作成し、誤操作によるデータ損失のリスクを軽減します。バックアップとセルフホストサーバーの認証情報は安全に保管してください。",privacyPolicyDeletionTitle:"データの削除",privacyPolicyDeletionBody:`Yoursのデータは次の方法で削除できます。

• アプリ内でトレーニング計画、記録、カスタム種目を削除する。
• Yoursをアンインストールして、アプリが端末内に保存したデータを削除する。
• アプリのローカルディレクトリまたはその他の場所で自分が保管するバックアップファイルを削除する。

第三者の場所にあるバックアップは、その場所から削除する必要があります。`,privacyPolicyChildrenTitle:"子どものプライバシー",privacyPolicyChildrenBody:"未成年者は保護者の指導のもとでトレーニング機能を使用してください。",privacyPolicyThirdPartyTitle:"第三者サービス",privacyPolicyThirdPartyBody:"App Store、AppGallery、GitHub Releases、Cloudflareなどの配布・ホスティングサービスは、各自のプライバシーポリシーに基づき、アクセス、ダウンロード、必要なサービスログを処理します。Yoursはこれらのサービスが独自に行う処理を管理できません。",privacyPolicyContactTitle:"お問い合わせ",privacyPolicyContactBody:"本ポリシーまたは個人情報の処理に関する質問は、mail@yours-app.ukまでメールでお問い合わせください。",privacyPolicyUpdatesTitle:"ポリシーの更新",privacyPolicyUpdatesBody:"機能またはデータ処理方法が変更された場合、本ポリシーと更新日を更新します。再度同意が必要な場合、アプリはプライバシーポリシー確認画面を再表示します。",privacyConsentAgree:"同意して続ける",privacyConsentDecline:"同意せず終了",privacyInitializationFailed:"アプリを初期化できませんでした。もう一度お試しください。",commonRetry:"再試行",workoutRestSkipShort:"スキップ",workoutLessRest15:"休憩を15秒短縮",workoutMoreRest15:"休憩を15秒延長",workoutRestDoneToast:"休憩終了・次のセットへ",workoutRestBubble:"休憩 {time}",workoutRestBubbleOver:"再開",workoutCompleteSetAction:"第{set}セット完了",workoutUpdateSetAction:"第{set}セットを更新",workoutSetUpdated:"第{set}セットを更新しました",workoutSetOfTotal:"/ {total} セット",workoutScrubberTip:"{exercise} · 第{set}セット",workoutScrubberSemantic:"セット進捗スライダー",workoutEditRest:"休憩時間を変更",workoutEditNote:"メモを編集",workoutAddNote:"メモを追加",workoutUnitReps:"回",profileCompanionPrefix:"Yoursと記録した日数",profileDaysUnit:"日",profileSinceDate:"{date} から",profileVolumeTitle:"トレーニング量",profileRangeDay:"日",profileRangeWeek:"週",profileRangeMonth:"月",profileRangeYear:"年",navMainTabsLabel:"メインナビゲーション",profileVolumeRangeLabel:"期間",profileSkillsTitle:"Yours スキル",profileBackedUpAt:"{time} バックアップ済",settingsAppearanceSystem:"システム",aboutVersionLine:"v{version} · オープンソース · ローカル優先",aboutOpenSourceLocal:"オープンソース · ローカル優先",aboutWebsiteTitle:"公式サイト",aboutGithubTitle:"GitHub",aboutUpdateChecking:"確認中",aboutUpdateLatest:"最新です",aboutUpdateNewVersion:"新バージョン {version}",aboutUpdateFailed:"確認に失敗",aboutLinkOpenFailed:"開けません",exerciseSearchOrCreateHint:"検索または作成",exerciseCreateInline:"「{name}」を作成",exerciseUncategorized:"未分類",exerciseHoldToDelete:"長押しで削除",exerciseDeleteDialogTitle:"種目を削除",exerciseDeleteDialogMessage:"「{name}」を削除しますか？",exerciseBodyPartHint:"部位",exerciseEquipmentHint:"器具",exerciseOptionalLabel:"任意",exerciseDescriptionPlaceholder:"フォームの要点など簡単なメモ",exerciseNamePlaceholder:"種目名",exerciseAddCustomChip:"その他",dataLastBackupLabel:"前回のバックアップ",dataNoBackupYet:"バックアップはまだありません",dataBackupAndShare:"バックアップして共有",dataCreateBackupOnly:"バックアップを作成",dataSaveToICloud:"iCloud に保存",dataICloudAt:"iCloud · {time}",dataICloudSignedOut:"iCloud 未サインイン",dataICloudUnavailable:"iCloud 利用不可",dataBackupPlaintextNote:"バックアップは暗号化されていません。公開しないでください。",dataBackupAndroidPlaintextNote:"バックアップは暗号化されていません。公開しないでください。Documents/有思/backups に保存されます。",dataRestoreFromBackup:"バックアップから復元",dataVaultExportedAt:"{time} エクスポート済",dataVaultNotExported:"未エクスポート",dataVaultExportBtn:"エクスポート",dataVaultImportBtn:"inbox を取り込む",dataServerUnconfigured:"未設定",dataServerPendingCount:"件の未同期",dataServerAllSynced:"すべて同期済み",dataServerSyncNow:"今すぐ同期",dataServerSettingsTooltip:"サーバー設定",dataServerLatestSnapshot:"最新スナップショット {time}",dataServerNoSnapshot:"サーバーにまだスナップショットがありません",restoreSourceTitle:"復元元",restoreSourceFile:"ファイル",restoreSourceFileSub:"Yours バックアップを選択",restoreSourceICloud:"iCloud Drive",restoreSourceICloudRecent:"最新 {time}",restoreSourceICloudPick:"iCloud 内のバックアップを選択",restoreConfirmTitle:"このバックアップを復元しますか？",restoreDefaultLabel:"Yours バックアップ",restoreServerSnapshotLabel:"サーバースナップショット",restoreConfirmWarn:"この端末のデータが置き換わります。置き換え前に自動で現在のコピーを保存します。",restoreHoldAction:"長押しで復元",restoreInProgress:"復元中…",restoreDoneTitle:"復元しました",restoreDoneSafety:"元のデータは「{name}」として保存しました",restoreDoneOk:"完了",serverFieldUrl:"アドレス",serverFieldApiKey:"API キー",serverFieldOptional:"任意",serverFieldApiKeyHint:"空欄なら送信しません",serverTestBtn:"接続テスト",serverTestAvailable:"利用可能 · {count} 件",serverTestFailed:"接続できません",serverCopyDiagnostics:"診断をコピー",serverCopied:"コピー済",serverClearBtn:"クリア",serverShowKeyTooltip:"キーを表示",serverHideKeyTooltip:"キーを隠す",skillsTitle:"Yours スキル",skillsLead:"AI で記録を分析し、プランの作成や種目の追加ができます。",skillsSec1Sub:"できること",skillsSec2Sub:"使い方",skillsCap1Title:"計画を作成",skillsCap1Desc:"目標・時間・器具からそのまま取り込める計画を作成。",skillsCap2Title:"計画を調整",skillsCap2Desc:"既存の計画を変更しても、過去の記録はそのまま。",skillsCap3Title:"種目ライブラリ拡張",skillsCap3Desc:"計画で使われる未登録の種目もまとめて追加。",skillsCap4Title:"記録を分析",skillsCap4Desc:"書き出した記録を読み、筋トレと有酸素・ストレッチを分けて分析。",skillsCap5Title:"次の周期を設計",skillsCap5Desc:"実際にこなした記録をもとに今後数週間を設計。",skillsFineNote:"inbox/ にファイルを置くだけで事前に自己チェックします。取り込むかどうかは Yours 内であなたが決められます。",skillsStep1Title:"インストール",skillsStep1DescPrefix:"YoursVault 内の ",skillsStep1DescSuffix:" を AI ツールのスキルフォルダに配置します（初回のみ）。",skillsStep1Action:"リンクをコピー",skillsStep1Status:"リンクをコピー済",skillsStep2Title:"トレーニング記録",skillsStep2Desc:"トレーニングデータを Vault に書き出す。",skillsStep2Action:"書き出す",skillsStep2Status:"{when} 書き出し済",skillsStep3Title:"AI への指示",skillsStep3Desc:"この一文を送り、後半は自由に書き換えられます。",skillsStep3Action:"コピー",skillsStep3Status:"コピー済",skillsStep4Title:"AI の提案",skillsStep4Desc:"inbox/ の内容を確認してから取り込みます。",skillsStep4Action:"取り込む",skillsPromptPrefix:"",skillsPromptMiddle:" で私の Yours Vault を処理して。",skillsPromptEnd:"。",skillsPresetCycle:"周期設計",skillsPresetLib:"種目追加",skillsPresetBench:"ベンチ分析",skillsPresetCycleText:"直近8週間の記録をもとに、週4日の次の4週間サイクルを組んで",skillsPresetLibText:"ジムで使える種目をライブラリに追加して：スミスマシン、ケーブル、ダンベル30kgまで",skillsPresetBenchText:"過去3ヶ月のバーベルベンチプレスが停滞していないか見て、来月の調整案を出して",skillsJustNow:"たった今",aboutBrandTitle:"Yours"}};function qi(e,n){if(e==="zh"||e==="en"||e==="ja")return e;let t=(n??"zh").toLowerCase();return t.startsWith("ja")?"ja":t.startsWith("en")?"en":"zh"}function u(e,n,t){let r=Ki[e]?.[n]??Ki.zh[n]??Ki.en[n]??n;return t?r.replace(/\{(\w+)\}/g,(o,i)=>{let a=t[i];return a===void 0?o:String(a)}):r}function be(e,n,t,r){return e==="en"?t:e==="ja"?r:n}function xl(e,n){return u(n,"mood"+e[0].toUpperCase()+e.slice(1))}import{Button as En,DragGesture as Dg,FlowLayout as Bg,HStack as Tt,Image as In,Rectangle as Es,RoundedRectangle as Co,Spacer as Qt,Text as Ue,TextField as Si,VStack as We,ZStack as Po,useEffect as Vl,useRef as Ig,useState as Jt}from"scripting";import{GeometryReader as Ku,ScrollView as Zu,VStack as _u}from"scripting";function Bt({palette:e,children:n}){return<Ku>
      {({safeAreaInsets:t})=><Zu tint={e.accent}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={e.bg}ignoresSafeArea={{regions:"container",edges:"vertical"}}>
          <_u spacing={0}padding={{top:t.top,bottom:t.bottom}}>
            {n}
          </_u>
        </Zu>}
    </Ku>}var ds=["胸","背","腿","肩","手臂","核心","全身"],Cl=["杠铃","哑铃","绳索","器械","自重","壶铃"];var $u={73:"bench_press",184:"deadlift",348:"lateral_raise",615:"barbell_squat",458:"plank"},Zi={zh:{bench_press:{name:"杠铃卧推",bodyPart:"胸",equipment:"卧推凳、杠铃",primaryMuscles:"胸大肌 · 三头肌 · 三角肌前束",description:"仰卧在卧推凳上，稳定肩胛，控制杠铃下降至胸前，再用胸部和三头肌协同推起。"},deadlift:{name:"传统硬拉",bodyPart:"背",equipment:"杠铃",primaryMuscles:"后侧链 · 背部 · 核心",description:"靠近杠铃站立，保持背部中立，髋膝协同伸展将杠铃拉起，再有控制地下放。"},lateral_raise:{name:"哑铃侧平举",bodyPart:"肩",equipment:"哑铃",primaryMuscles:"三角肌中束",description:"手肘微屈，将哑铃向身体两侧抬起至接近肩高，稍停后有控制地下放。"},barbell_squat:{name:"杠铃深蹲",bodyPart:"腿",equipment:"杠铃",primaryMuscles:"股四头肌 · 臀部 · 核心",description:"保持核心收紧，膝盖沿脚尖方向下蹲，再有控制地站起。"},plank:{name:"平板支撑",bodyPart:"核心",equipment:"自重",primaryMuscles:"腹肌 · 腹斜肌 · 核心稳定",description:"用前臂支撑，身体保持直线，收紧核心并避免塌腰。"}},en:{bench_press:{name:"Bench Press",bodyPart:"Chest",equipment:"Bench · Barbell",primaryMuscles:"Pectorals · Triceps · Front deltoids",description:"Lie on the bench with your shoulder blades set. Lower the bar under control, then press it up using your chest and triceps."},deadlift:{name:"Deadlift",bodyPart:"Back",equipment:"Barbell",primaryMuscles:"Posterior chain · Back · Core",description:"Stand close to the bar, keep your back neutral, and extend your hips and knees together before lowering the bar with control."},lateral_raise:{name:"Lateral Raise",bodyPart:"Shoulders",equipment:"Dumbbells",primaryMuscles:"Lateral deltoids",description:"Raise the dumbbells out to the sides with a slight bend in the elbows, pause near shoulder height, then lower with control."},barbell_squat:{name:"Barbell Squat",bodyPart:"Legs",equipment:"Barbell",primaryMuscles:"Quadriceps · Glutes · Core",description:"Keep your core braced as you squat with your knees tracking over your toes, then stand back up under control."},plank:{name:"Plank",bodyPart:"Core",equipment:"Bodyweight",primaryMuscles:"Abdominals · Obliques · Core stability",description:"Support yourself on your forearms, keep your body in a straight line, and brace your core without letting your hips sag."}},ja:{bench_press:{name:"ベンチプレス",bodyPart:"胸",equipment:"ベンチ · バーベル",primaryMuscles:"大胸筋 · 上腕三頭筋 · 三角筋前部",description:"肩甲骨を安定させてベンチに仰向けになり、バーベルを胸元までコントロールして下ろした後、胸と上腕三頭筋を使って押し上げます。"},deadlift:{name:"デッドリフト",bodyPart:"背中",equipment:"バーベル",primaryMuscles:"ポステリアチェーン · 背中 · 体幹",description:"バーベルの近くに立ち、背中をまっすぐに保ちながら股関節と膝を同時に伸ばし、コントロールして下ろします。"},lateral_raise:{name:"ダンベルサイドレイズ",bodyPart:"肩",equipment:"ダンベル",primaryMuscles:"三角筋中部",description:"肘を軽く曲げ、ダンベルを肩の高さ付近まで横に上げてから、コントロールして下ろします。"},barbell_squat:{name:"バーベルスクワット",bodyPart:"脚",equipment:"バーベル",primaryMuscles:"大腿四頭筋 · 臀筋 · 体幹",description:"体幹を安定させ、膝をつま先の方向に合わせてしゃがみ、コントロールして立ち上がります。"},plank:{name:"プランク",bodyPart:"体幹",equipment:"自重",primaryMuscles:"腹筋 · 腹斜筋 · 体幹安定",description:"前腕で体を支えて一直線を保ち、腰が落ちないように体幹を引き締めます。"}}},eg={zh:{},en:{手臂:"Arms",全身:"Full Body",绳索:"Cable",器械:"Machine",壶铃:"Kettlebell"},ja:{手臂:"腕",全身:"全身",绳索:"ケーブル",器械:"マシン",壶铃:"ケトルベル"}};function El(e){return e.trim().replace(/\s+/g," ").toLowerCase()}function cs(e,n){let t=new Map,r=new Map;if(e.some(o=>!o.exerciseSyncId&&o.exerciseId==null))for(let o of n)for(let i of[o.chineseName,o.englishName]){let a=El(i);a&&r.set(a,r.has(a)&&r.get(a)!==o.id?null:o.id)}return e.forEach((o,i)=>{let a=o.exerciseSyncId?n.find(l=>l.syncId===o.exerciseSyncId)?.id:o.exerciseId??r.get(El(o.exerciseName));a!=null&&t.set(a,i)}),t}function Tr(e,n="zh"){if(e.isCustom||e.remoteId==null)return null;let t=$u[e.remoteId];return t?Zi[n]?.[t]??Zi.zh[t]??null:null}function kr(e,n="zh"){let t=Zi.zh,r=Zi[n]??t;for(let o of Object.keys(t)){let i=t[o],a=r[o];if(a){if(i.bodyPart===e)return a.bodyPart;if(i.equipment===e)return a.equipment}}return eg[n]?.[e]??e}function _i(e,n="zh"){let t=Tr(e,n);return t?t.name:e.chineseName.trim()||e.englishName.trim()}function Pl(e,n="zh"){let t=e.equipment.trim();return t?Tr(e,n)?.equipment??kr(t,n):""}function us(e,n="zh"){let t=Tr(e,n),r=e.bodyPart.trim(),o=e.equipment.trim(),i=[];return r&&i.push(t?.bodyPart??kr(r,n)),o&&i.push(t?.equipment??kr(o,n)),i.filter(a=>a.trim().length>0).join(" · ")}function gs(e,n="zh"){let t=Tr(e,n);if(t&&t.description.trim().length>0)return t.description.trim();let r=e.description.trim();return r.length>0?r:e.primaryMuscles.trim()}function Dl(e,n="zh"){let r=Tr(e,n)?.name.trim()??"";if(r.length>0)return Array.from(r)[0].toUpperCase();let o=e.chineseName.trim()||e.bodyPart.trim();return o?Array.from(o)[0]:"动"}function fs(e,n,t="zh"){let r=n.trim().toLowerCase();if(!r)return!0;let o=Tr(e,t),i=kr(e.bodyPart.trim(),t),a=kr(e.equipment.trim(),t),l=[e.chineseName,e.englishName,e.bodyPart,e.equipment,e.primaryMuscles,e.description??"",o?.name??"",o?.description??"",i,a].join(" ").toLowerCase();return r.split(/\s+/).every(g=>l.includes(g))}function Bl(e,n="",t="zh"){let r=n.trim().toLowerCase(),o=new Map;for(let g of e){if(r.length>0&&!fs(g,r,t))continue;let s=g.bodyPart.trim(),c=o.get(s);c?c.push(g):o.set(s,[g])}let i=[];for(let g of ds){let s=o.get(g);s&&s.length>0&&(i.push({partKey:g,exercises:s}),o.delete(g))}let a=[...o.keys()].filter(g=>g.length>0).sort((g,s)=>g<s?-1:g>s?1:0);for(let g of a){let s=o.get(g);s&&s.length>0&&(i.push({partKey:g,exercises:s}),o.delete(g))}let l=o.get("");return l&&l.length>0&&i.push({partKey:"",exercises:l}),i}function Il(e,n,t="zh"){let r=n.trim().toLowerCase();if(!r)return!0;for(let o of e){if(o.chineseName.trim().toLowerCase()===r||o.englishName.trim().toLowerCase()===r)return!0;let i=Tr(o,t)?.name.trim().toLowerCase();if(i&&i===r)return!0}return!1}function Nl(e,n){let t=n.trim();if(!t||!e)return[{text:e,matched:!1}];let r=e.toLowerCase(),o=t.toLowerCase(),i=[],a=0;for(;a<e.length;){let l=r.indexOf(o,a);if(l<0){i.push({text:e.slice(a),matched:!1});break}l>a&&i.push({text:e.slice(a,l),matched:!1}),i.push({text:e.slice(l,l+t.length),matched:!0}),a=l+t.length}return i.length>0?i:[{text:e,matched:!1}]}import{Button as Ql,Canvas as Ag,DragGesture as Ul,HStack as Yl,Image as Sg,RoundedRectangle as _o,Spacer as As,Picker as Tg,SVG as Eg,Text as $o,VStack as Zo,ZStack as Ss,useEffect as Cg,useRef as qo,useState as ta}from"scripting";var $i={home:`<svg width="23" height="23" viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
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
</svg>`},Rl={home:$i.home.replace(/currentColor/g,"#FFFFFF"),plan:$i.plan.replace(/currentColor/g,"#FFFFFF"),exercises:$i.exercises.replace(/currentColor/g,"#FFFFFF"),profile:$i.profile.replace(/currentColor/g,"#FFFFFF")};var tg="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",Ko;function Ml(){if(Ko!==void 0)return Ko;try{let e=Data.fromBase64String(tg);Ko=e?UIImage.fromData(e):null}catch{Ko=null}return Ko}var Ll={brightness:"light",bg:"#FFFFFF",surface:"#F6F6F7",panel:"#F6F6F7",elevated:"#FFFFFF",fg:"#1F1A17",muted:"#6B6B71",subtle:"#A2A2A8",border:"#E6E6E9",accent:"#D86F32",accentPressed:"#BF5D26",accentSoft:"#D86F3224",danger:"#C94A3A",dangerSoft:"#C94A3A14",success:"#3F8F5B",warn:"#B88221",controlOverlay:"#EFEFF1",controlOverlayFg:"#3A3A40",controlOverlayMuted:"#7A7A80",controlOverlayBorder:"#E1E1E5",segmentedTrack:"#1F1A170F"},Hl={brightness:"dark",bg:"#17171F",surface:"#242431",panel:"#1D1D28",elevated:"#2B2B39",fg:"#F2F0ED",muted:"#AAA5B6",subtle:"#8B8998",border:"#383747",accent:"#E8793A",accentPressed:"#FF8A4D",accentSoft:"#E8793A26",danger:"#ED3B4D",dangerSoft:"#ED3B4D14",success:"#5FAA73",warn:"#E2AA45",controlOverlay:"#242431",controlOverlayFg:"#F2F0ED",controlOverlayMuted:"#AAA5B6",controlOverlayBorder:"#383747",segmentedTrack:"#F2F0ED0F"};function Ce(e){return{colors:[e.brightness==="dark"?"#282835":"#FAFAFB",e.surface],startPoint:"top",endPoint:"bottom"}}var Ol={sm:10,md:14,lg:18,xl:24,pill:999,card:24,input:14,compactInput:10,button:18,status:999,sheet:28,poster:18};var G={pageInset:16,cardPadding:18,componentGap:16,compactGap:8,formGap:14,tabletShortestSide:700,workoutMaxWidth:460,workoutTitleFontSize:17,scrubberHeight:26,posterWidth:340,posterHeight:544,posterExportWidth:1080,posterExportHeight:1728},Gn={pageTitle:28,cardTitle:18,body:14,bodyMuted:13,label:12,metric:20,time:16,button:15,workoutNumber:38,timerNumber:34,sideNavLabel:12};function Wl(e){return e*.2237}function Fl(e,n=!0){return e==="light"?Ll:e==="dark"||n?Hl:Ll}function Pg(e){return Array.isArray(e)?e.filter(n=>n!=null&&typeof n!="boolean"):e!=null&&typeof e!="boolean"?e:void 0}function Aa({tabKey:e}){return<Eg code={Rl[e]}renderingMode="template"antialiased={!0}/>}var na=68,Xl=8,ea=na+Xl;function Ft({palette:e,radius:n,tint:t,showMood:r}){let o=e.brightness==="dark";return<_o cornerRadius={n}style="continuous"fill="thinMaterial"overlay={<_o cornerRadius={n}style="continuous"fill={t?{color:t,opacity:.94}:r?o?"rgba(32,32,45,0.48)":"rgba(255,255,255,0.36)":o?"rgba(32,32,45,0.80)":"rgba(255,255,255,0.62)"}stroke={{shapeStyle:o?"rgba(255,255,255,0.15)":"rgba(31,26,23,0.09)",strokeStyle:{lineWidth:1}}}/>}shadow={{color:o?"rgba(0,0,0,0.28)":"rgba(0,0,0,0.09)",radius:n<=24?8:16,y:n<=24?4:8}}allowsHitTesting={!1}/>}function Jl({tabs:e,selected:n,onSelect:t,palette:r,reduceMotion:o,availableWidth:i}){let l=G.pageInset,g=Math.max(0,i-2*l),s=Math.max(0,g-8-2*(e.length-1))/e.length;return<Yl spacing={2}frame={{width:g,height:62}}background={<Ft palette={r}radius={31}/>}>
      {e.map(({key:c,title:d})=>{let f=c===n,m=f?r.accent:r.muted;return<Ql key={c}buttonStyle="plain"action={()=>t(c)}>
            <Zo spacing={3}frame={{width:s,height:54}}foregroundStyle={m}background={f?{color:r.accent,opacity:.15}:"clear"}clipShape={{type:"capsule",style:"continuous"}}contentShape={{type:"rect",cornerRadius:0}}animation={o?void 0:{animation:Animation.easeOut(.16),value:f}}>
              <Aa tabKey={c}/>
              <$o font={11}fontWeight="semibold"lineLimit={1}foregroundStyle={m}>{d}</$o>
            </Zo>
          </Ql>})}
    </Yl>}function Gl({tabs:e,selected:n,onSelect:t,palette:r,reduceMotion:o}){let[i,a]=ta(null),l=s=>Math.max(0,Math.min((e.length-1)*ea,s-na/2)),g=i??e.findIndex(s=>s.key===n)*ea;return<Zo spacing={24}padding={{top:18}}frame={{width:104}}>
      <Ur size={40}palette={r}/>
      <Ss alignment="top"padding={4}background={<Ft palette={r}radius={22}/>}>
        <_o cornerRadius={18}fill={{color:r.accent,opacity:.15}}frame={{width:80,height:na}}offset={{x:0,y:g}}animation={o||i!==null?void 0:{animation:Animation.easeOut(.16),value:g}}allowsHitTesting={!1}/>
        <Zo spacing={Xl}simultaneousGesture={Ul({minDistance:6,coordinateSpace:"local"}).onChanged(({location:s})=>a(l(s.y))).onEnded(({location:s})=>{a(null),t(e[Math.round(l(s.y)/ea)].key)})}>
          {e.map(({key:s,title:c},d)=><Ql key={s}buttonStyle="plain"action={()=>t(s)}>
              <Zo spacing={5}frame={{width:80,height:na}}contentShape={{type:"rect",cornerRadius:18}}foregroundStyle={d===Math.round(g/ea)?r.accent:r.muted}>
                <Aa tabKey={s}/>
                <$o font={12}fontWeight="semibold"lineLimit={1}>{c}</$o>
              </Zo>
            </Ql>)}
        </Zo>
      </Ss>
      <As/>
    </Zo>}function Ur({size:e=40,palette:n}){let t=Ml(),r=Wl(e);return t?<Sg image={t}resizable={!0}scaleToFill={!0}frame={{width:e,height:e}}clipShape={{type:"rect",cornerRadius:r,style:"continuous"}}/>:<Ss frame={{width:e,height:e}}background={n.accent}clipShape={{type:"rect",cornerRadius:r,style:"continuous"}}>
      <$o font={Math.round(e*.45)}fontWeight="heavy"foregroundStyle="#FFFFFF">
        Y
      </$o>
    </Ss>}function Ai({children:e,padding:n=G.cardPadding,radius:t=Ol.card,glass:r=!1,palette:o}){let i=Pg(e);return<Zo alignment="leading"spacing={G.compactGap}padding={n}frame={{maxWidth:"infinity",alignment:"leading"}}background={r?<Ft palette={o}radius={t}/>:<_o cornerRadius={t}style="continuous"fill={Ce(o)}stroke={{shapeStyle:o.border,strokeStyle:{lineWidth:.8}}}/>}>
      {i}
    </Zo>}function Yr({options:e,selected:n,onSelect:t}){return<Tg title=""value={n}onChanged={r=>{let o=e.find(i=>i.value===r);o&&o.value!==n&&t(o.value)}}pickerStyle="segmented"frame={{maxWidth:"infinity"}}>
      {e.map(({value:r,label:o})=><$o key={r}tag={r}>{o}</$o>)}
    </Tg>}function Eo({title:e,holdHint:n,durationMs:t=850,danger:r=!0,expand:o=!0,locale:i="zh",onConfirm:a,palette:l}){let[g,s]=ta(0),[c,d]=ta(!1),[f,m]=ta(0),A=qo(!1),p=qo(!1),y=qo(null),k=qo(null),T=qo([]),S=n??be(i,"请长按不放以确认","Hold to confirm","長押しして確定"),v=r?l.danger:l.fg,B=r?l.brightness==="light"?"rgba(201, 74, 58, 0.16)":"rgba(237, 59, 77, 0.16)":l.brightness==="light"?"rgba(216, 111, 50, 0.16)":"rgba(232, 121, 58, 0.16)";function C(){for(let w of T.current)clearTimeout(w);T.current=[]}function E(){y.current&&(clearInterval(y.current),y.current=null),k.current&&(clearTimeout(k.current),k.current=null),C()}Cg(()=>()=>E(),[]);function x(){d(!0),C();let w=[-7,7,-5,4,-2,0];T.current=w.map((D,R)=>setTimeout(()=>m(D),R*50)),k.current&&clearTimeout(k.current),k.current=setTimeout(()=>{d(!1)},1600)}function b(){if(A.current)return;A.current=!0,p.current=!1,d(!1);let w=Date.now();HapticFeedback.lightImpact(),y.current&&clearInterval(y.current),y.current=setInterval(()=>{if(!A.current)return;let D=Math.min(1,(Date.now()-w)/t);s(D),D>=1&&!p.current&&(p.current=!0,A.current=!1,y.current&&(clearInterval(y.current),y.current=null),HapticFeedback.mediumImpact(),a(),s(0))},24)}function h(w){A.current&&(A.current=!1,y.current&&(clearInterval(y.current),y.current=null),s(0),w&&!p.current&&x())}return<Yl spacing={0}padding={{horizontal:20}}frame={o?{maxWidth:"infinity",height:50}:{minWidth:96,height:50}}background={<Ss alignment="leading"background={l.surface}>
          <Ag opaque={!1}allowsHitTesting={!1}draw={(w,D)=>{g<=0||(w.fillStyle=B,w.fillRect(0,0,D.width*Math.min(1,g),D.height))}}/>
        </Ss>}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<_o cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:l.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}contentShape={{type:"rect",cornerRadius:16}}offset={{x:f,y:0}}animation={{animation:Animation.easeOut(.12),value:f}}gesture={Ul({minDistance:0}).onChanged(w=>{if(Math.hypot(w.translation.width,w.translation.height)>16){h(!0);return}!A.current&&!p.current&&b()}).onEnded(()=>{p.current||h(!0),p.current=!1})}>
      {o?<As/>:null}
      <$o font={Gn.button}fontWeight="heavy"foregroundStyle={v}lineLimit={1}>
        {c?S:e}
      </$o>
      {o?<As/>:null}
    </Yl>}function Do(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Ng(e){return e.brightness==="light"?"rgba(63, 143, 91, 0.10)":"rgba(95, 170, 115, 0.14)"}function Rg(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Xr({radius:e,color:n,lineWidth:t=1}){return<Co cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:n,strokeStyle:{lineWidth:t}}}allowsHitTesting={!1}/>}function Mg({text:e,query:n,palette:t}){let r=n.trim();if(!r)return<Ue font={15}fontWeight="medium"foregroundStyle={t.fg}lineLimit={1}>
        {e}
      </Ue>;let o=Nl(e,r),i=Do(t);return<Ue font={15}fontWeight="medium"foregroundStyle={t.fg}lineLimit={1}styledText={{content:o.map(a=>a.matched?{content:a.text,bold:!0,foregroundColor:t.accent,backgroundColor:i}:a.text)}}/>}function _l({exercises:e,locale:n,palette:t,lastSavedEvent:r=null,deletingExerciseId:o=null,onOpenSheet:i}){let[a,l]=Jt(""),[g,s]=Jt([]),[c,d]=Jt(null),[f,m]=Jt(null),A=Ig(null);Vl(()=>{if(r)return l(""),d(r.bodyPart.trim()),m(r.id),A.current&&clearTimeout(A.current),A.current=setTimeout(()=>{m(null)},1400),()=>{A.current&&(clearTimeout(A.current),A.current=null)}},[r?.token]),Vl(()=>{s([])},[a]);let p=a.trim(),y=p.length>0,k=Bl(e,p,n),T=Il(e,p,n),S=y&&!T,v=Rg(t),B=Do(t);return<Bt palette={t}>
      <We alignment="leading"spacing={0}padding={{leading:G.pageInset,trailing:G.pageInset,top:12,bottom:28}}>
        {}
        <Tt padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
          <Ue font={28}fontWeight="bold"foregroundStyle={t.fg}>
            {u(n,"exerciseLibrary")}
          </Ue>
          <Qt/>
          <En action={()=>i({exercise:null})}buttonStyle="plain"accessibilityLabel={u(n,"exerciseAdd")}>
            <In systemName="plus"font={22}fontWeight="medium"foregroundStyle={t.fg}frame={{width:36,height:36}}/>
          </En>
        </Tt>

        {}
        <Tt spacing={12}padding={{horizontal:16,vertical:11}}frame={{maxWidth:"infinity"}}background={Ce(t)}clipShape={{type:"rect",cornerRadius:22,style:"continuous"}}overlay={<Xr radius={22}color={t.border}/>}>
          <In systemName="magnifyingglass"font={17}foregroundStyle={t.muted}/>
          <Si title={u(n,"exerciseSearchOrCreateHint")}prompt={u(n,"exerciseSearchOrCreateHint")}value={a}onChanged={l}font={16}foregroundStyle={t.fg}tint={t.accent}/>
          {a.length>0?<En action={()=>l("")}buttonStyle="plain"accessibilityLabel={u(n,"commonCancel")}>
              <Po frame={{width:24,height:24}}background={t.muted}clipShape="circle">
                <In systemName="xmark"font={11}fontWeight="bold"foregroundStyle="#FFFFFF"/>
              </Po>
            </En>:null}
        </Tt>

        <We frame={{height:14}}/>

        {k.length===0&&!S?<We alignment="center"spacing={0}padding={18}frame={{maxWidth:"infinity"}}background={t.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Xr radius={24}color={t.border}/>}>
            <Po frame={{width:42,height:42}}background={t.brightness==="light"?"rgba(107, 107, 113, 0.12)":"rgba(170, 165, 182, 0.14)"}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
              <In systemName="list.bullet"font={18}foregroundStyle={t.muted}/>
            </Po>
            <We frame={{height:10}}/>
            <Ue font={13}foregroundStyle={t.muted}multilineTextAlignment="center">
              {u(n,"exerciseEmpty")}
            </Ue>
            <We frame={{height:12}}/>
            <En action={()=>i({exercise:null})}buttonStyle="plain">
              <Ue font={15}fontWeight="heavy"foregroundStyle={t.accent}>
                {u(n,"commonAdd")}
              </Ue>
            </En>
          </We>:<We alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}background={Ce(t)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Xr radius={24}color={t.border}/>}>
            {k.map((C,E)=>{let x=y?!g.includes(C.partKey):c===C.partKey,b=C.partKey.length===0?u(n,"exerciseUncategorized"):kr(C.partKey,n);return<We key={C.partKey||"__uncategorized__"}alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                  {}
                  <En action={()=>{if(HapticFeedback.selection(),y){s(h=>h.includes(C.partKey)?h.filter(w=>w!==C.partKey):[...h,C.partKey]);return}d(h=>h===C.partKey?null:C.partKey)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                    <Tt spacing={0}padding={{horizontal:18}}frame={{maxWidth:"infinity",height:54}}contentShape="rect">
                      <Ue font={16}fontWeight="heavy"foregroundStyle={t.fg}lineLimit={1}>
                        {b}
                      </Ue>
                      <Qt/>
                      <Ue font={15}fontWeight="bold"fontWidth="condensed"monospacedDigit={!0}foregroundStyle={x?t.fg:t.subtle}>
                        {String(C.exercises.length)}
                      </Ue>
                      <In systemName="chevron.right"font={13}fontWeight="semibold"foregroundStyle={t.subtle}padding={{leading:10}}rotationEffect={x?90:0}animation={{animation:Animation.smooth({duration:.28}),value:x}}/>
                    </Tt>
                  </En>

                  {}
                  {x?<We alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                      {C.exercises.map((h,w)=>{let D=w===C.exercises.length-1,R=f!=null&&h.id===f,M=o!=null&&h.id===o,W=_i(h,n),Q=Pl(h,n);return<En key={h.id}action={()=>i({exercise:h})}buttonStyle="plain"frame={{maxWidth:"infinity"}}opacity={M?0:1}animation={{animation:Animation.easeOut(.22),value:M}}>
                            <Tt alignment="firstTextBaseline"spacing={10}padding={{leading:18,trailing:18,top:9,bottom:D?16:9}}frame={{maxWidth:"infinity",alignment:"leading"}}background={R?B:"rgba(0, 0, 0, 0.001)"}animation={{animation:Animation.easeOut(.5),value:R}}>
                              <Mg text={W}query={p}palette={t}/>
                              <Qt/>
                              {Q.length>0?<Ue font={12}foregroundStyle={t.subtle}lineLimit={1}>
                                  {Q}
                                </Ue>:null}
                            </Tt>
                          </En>})}
                    </We>:null}

                  {E<k.length-1||S?<Es fill={v}frame={{maxWidth:"infinity",height:1}}/>:null}
                </We>})}

            {}
            {S?<En action={()=>i({exercise:null,initialName:p})}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                <Tt spacing={8}padding={{horizontal:18}}frame={{maxWidth:"infinity",height:54}}background="rgba(0, 0, 0, 0.001)">
                  <In systemName="plus"font={16}fontWeight="bold"foregroundStyle={t.accent}/>
                  <Ue font={15}fontWeight="heavy"foregroundStyle={t.accent}lineLimit={1}>
                    {u(n,"exerciseCreateInline",{name:p})}
                  </Ue>
                  <Qt/>
                </Tt>
              </En>:null}
          </We>}
      </We>
    </Bt>}function Kl({label:e,onPressed:n,primary:t=!1,danger:r=!1,enabled:o=!0,palette:i}){let a=t?"#FFFFFF":r?i.danger:i.fg,l=t?i.accent:i.surface;return<En action={()=>{o&&n()}}buttonStyle="plain"disabled={!o}frame={{maxWidth:"infinity"}}opacity={o?1:.4}>
      <Tt padding={{horizontal:16}}frame={{maxWidth:"infinity",height:50}}background={l}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={t?void 0:<Xr radius={16}color={i.border}/>}>
        <Qt/>
        <Ue font={15}fontWeight="heavy"foregroundStyle={a}lineLimit={1}>
          {e}
        </Ue>
        <Qt/>
      </Tt>
    </En>}function Zl({presets:e,value:n,locale:t,customHint:r,palette:o,onChanged:i}){let[a,l]=Jt(!1),[g,s]=Jt(""),c=n?.trim()??"",f=c.length>0&&!e.includes(c)?[...e,c]:[...e],m=Do(o);function A(){if(!a)return;let p=g.trim();if(l(!1),s(""),!p)return;let y=p.toLowerCase();for(let k of e){let T=kr(k,t);if(k.toLowerCase()===y||T.toLowerCase()===y){i(k);return}}if(c&&c.toLowerCase()===y){i(c);return}i(p)}return<We alignment="leading"spacing={8}frame={{maxWidth:"infinity"}}>
      <Bg spacing={8}>
        {f.map(p=>{let y=p===c,k=kr(p,t);return<En key={p}action={()=>{HapticFeedback.selection(),i(y?null:p)}}buttonStyle="plain">
              <Tt padding={{horizontal:14}}frame={{height:34}}background={y?m:o.surface}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:y?o.accent:o.border,strokeStyle:{lineWidth:y?1.5:1}}}allowsHitTesting={!1}/>}>
                <Ue font={14}fontWeight="bold"foregroundStyle={y?o.accent:o.fg}lineLimit={1}>
                  {k}
                </Ue>
              </Tt>
            </En>})}
      </Bg>

      {a?<Tt spacing={8}frame={{maxWidth:"infinity"}}>
          <Tt padding={{horizontal:14}}frame={{maxWidth:"infinity",height:34}}background={o.elevated}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:o.accent,strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>}>
            <Si title={r}prompt={r}value={g}onChanged={s}autofocus={!0}onSubmit={A}onBlur={A}font={14}foregroundStyle={o.fg}tint={o.accent}/>
          </Tt>
          <En action={A}buttonStyle="plain">
            <Po frame={{width:34,height:34}}background={o.accent}clipShape="circle">
              <In systemName="checkmark"font={13}fontWeight="bold"foregroundStyle="#FFFFFF"/>
            </Po>
          </En>
        </Tt>:<En action={()=>{s(""),l(!0)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}accessibilityLabel={u(t,"exerciseAddCustomChip")}>
          <Tt frame={{maxWidth:"infinity",height:34}}background={Ce(o)}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:o.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
            <Qt/>
            <Ue font={14}fontWeight="bold"foregroundStyle={o.muted}>
              +
            </Ue>
            <Qt/>
          </Tt>
        </En>}
    </We>}function Ts({label:e,optional:n,palette:t}){return<Tt spacing={5}alignment="center">
      <Ue font={12}fontWeight="heavy"foregroundStyle={t.muted}>
        {e}
      </Ue>
      {n?<Ue font={12}fontWeight="bold"foregroundStyle={t.subtle}>
          {n}
        </Ue>:null}
      <Qt/>
    </Tt>}function $l({exercise:e,initialName:n,repo:t,dataImagesDir:r,locale:o,palette:i,isLandscapeTablet:a=!1,onDismiss:l,onSaved:g,onDelete:s}){let[c,d]=Jt(e==null),[f,m]=Jt(!1),A=e?Tr(e,o):null,[p,y]=Jt(()=>n??A?.name??e?.chineseName??""),[k,T]=Jt(()=>{let J=e?.bodyPart.trim()??"";return J.length>0?J:null}),[S,v]=Jt(()=>{let J=e?.equipment.trim()??"";return J.length>0?J:null}),[B,C]=Jt(()=>A?.description??e?.description??""),[E,x]=Jt(!1),[b,h]=Jt(!1);async function w(){let J=p.trim();if(!(!J||f)){m(!0);try{let V=await t.saveExercise({id:e?.id,syncId:e?.syncId,remoteId:e?.remoteId??null,chineseName:J,englishName:e?.englishName??"",bodyPart:(k??"").trim(),equipment:(S??"").trim(),primaryMuscles:e?.primaryMuscles??"",description:B.trim(),imagePaths:e?.imagePaths??[],isCustom:!0});await g(V)}finally{m(!1)}}}async function D(){!e||f||await s(e)}let R=(()=>{let J=e?.imagePaths?.[0];if(!J)return null;let V=r?t.resolveImagePath(J,r):J;try{if(V&&FileManager.existsSync(V))return V}catch{return null}return null})(),M=p.trim().length>0&&!f,W=e?_i(e,o):"",Q=!!(e&&!A&&e.englishName.trim().length>0),X=e?us(e,o):"",I=e?gs(e,o):"";return<Po alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {}
      <Es fill="rgba(0, 0, 0, 0.34)"frame={{maxWidth:"infinity",maxHeight:"infinity"}}onTapGesture={()=>{f||l()}}/>

      {}
      <We alignment="center"spacing={0}padding={{leading:8,trailing:8,bottom:8}}frame={{maxWidth:a?520:"infinity"}}>
        <We alignment="leading"spacing={0}padding={{leading:20,trailing:20,top:10,bottom:22}}frame={{maxWidth:"infinity"}}background={i.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Xr radius={28}color={i.border}/>}shadow={{color:"rgba(0, 0, 0, 0.22)",radius:24,y:12}}>
          {}
          <Tt frame={{maxWidth:"infinity"}}padding={{bottom:14}}background="rgba(0, 0, 0, 0.001)"gesture={Dg({minDistance:8}).onEnded(J=>{!f&&J.translation.height>44&&l()})}>
            <Qt/>
            <Co cornerRadius={3}fill={i.border}frame={{width:38,height:5}}/>
            <Qt/>
          </Tt>

          {c||e==null?<We alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
              <Si title={u(o,"exerciseNamePlaceholder")}prompt={u(o,"exerciseNamePlaceholder")}value={p}onChanged={y}autofocus={e==null&&!(n??"").trim()}onFocus={()=>x(!0)}onBlur={()=>x(!1)}font={24}fontWeight="heavy"foregroundStyle={i.fg}tint={i.accent}padding={{top:4,bottom:8}}/>
              <Es fill={E?i.accent:i.border}frame={{maxWidth:"infinity",height:1.5}}/>

              <We frame={{height:18}}/>
              <Ts label={u(o,"exerciseBodyPartHint")}palette={i}/>
              <We frame={{height:8}}/>
              <Zl presets={ds}value={k}locale={o}customHint={u(o,"exerciseBodyPartHint")}palette={i}onChanged={T}/>

              <We frame={{height:18}}/>
              <Ts label={u(o,"exerciseEquipmentHint")}palette={i}/>
              <We frame={{height:8}}/>
              <Zl presets={Cl}value={S}locale={o}customHint={u(o,"exerciseEquipmentHint")}palette={i}onChanged={v}/>

              <We frame={{height:18}}/>
              <Ts label={u(o,"exerciseDescription")}optional={u(o,"exerciseOptionalLabel")}palette={i}/>
              <We frame={{height:8}}/>
              <We alignment="leading"padding={{horizontal:14,vertical:12}}frame={{maxWidth:"infinity",minHeight:88,alignment:"topLeading"}}background={Ce(i)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Xr radius={16}color={b?i.accent:i.border}lineWidth={b?1.5:1}/>}>
                <Si title={u(o,"exerciseDescriptionPlaceholder")}prompt={u(o,"exerciseDescriptionPlaceholder")}value={B}onChanged={C}axis="vertical"lineLimit={{min:3,max:5}}onFocus={()=>h(!0)}onBlur={()=>h(!1)}font={15}foregroundStyle={i.fg}tint={i.accent}/>
              </We>

              <We frame={{height:22}}/>
              <Kl label={u(o,"commonSave")}primary={!0}enabled={M}palette={i}onPressed={()=>{w()}}/>
            </We>:<We alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
              <Ue font={24}fontWeight="heavy"foregroundStyle={i.fg}>
                {W}
              </Ue>
              {Q?<Ue font={13}foregroundStyle={i.muted}padding={{top:4}}>
                  {e.englishName}
                </Ue>:null}

              {X.length>0||R?<Tt spacing={12}padding={{top:12}}>
                  {R?<In filePath={R}resizable={!0}scaleToFill={!0}frame={{width:54,height:54}}background={Do(i)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}/>:null}
                  {X.length>0?<Tt padding={{horizontal:12}}frame={{height:30}}background={Do(i)}clipShape={{type:"capsule",style:"continuous"}}>
                      <Ue font={13}fontWeight="heavy"foregroundStyle={i.accent}lineLimit={1}>
                        {X}
                      </Ue>
                    </Tt>:null}
                  <Qt/>
                </Tt>:null}

              {I.length>0?<Ue font={15}foregroundStyle={i.fg}lineSpacing={4}padding={{top:14}}>
                  {I}
                </Ue>:null}

              <We frame={{height:22}}/>
              <Tt spacing={10}frame={{maxWidth:"infinity"}}>
                <Kl label={u(o,"commonEdit")}palette={i}onPressed={()=>d(!0)}/>
                <Eo title={u(o,"commonDelete")}holdHint={u(o,"exerciseHoldToDelete")}durationMs={900}danger={!0}expand={!1}locale={o}palette={i}onConfirm={()=>{D()}}/>
              </Tt>
            </We>}
        </We>
      </We>
    </Po>}function Sa({title:e,exercises:n,locale:t,palette:r,selectedBlocks:o,selectedCount:i=0,onPick:a,onToggle:l,onCancel:g}){let[s,c]=Jt(""),d=o!=null,f=n.filter(p=>fs(p,s,t)),m=Do(r),A=Ng(r);return<We alignment="leading"spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
      {}
      <Tt spacing={8}padding={{horizontal:12}}frame={{maxWidth:"infinity",height:54}}background={r.accent}>
        <En action={g}buttonStyle="plain">
          <In systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"frame={{width:36,height:36}}/>
        </En>
        <Ue font={17}fontWeight="semibold"foregroundStyle="#FFFFFF"lineLimit={1}>
          {e??u(t,"planAddFromLibrary")}
        </Ue>
        <Qt/>
        {d?<Ue font={14}fontWeight="heavy"foregroundStyle="#FFFFFF"padding={{trailing:4}}>
            {u(t,"planSelectedCount",{count:i})}
          </Ue>:null}
      </Tt>

      {}
      <We padding={{leading:G.pageInset,trailing:G.pageInset,top:16,bottom:8}}frame={{maxWidth:"infinity"}}>
        <Tt spacing={12}padding={{horizontal:16,vertical:11}}frame={{maxWidth:"infinity"}}background={Ce(r)}clipShape={{type:"capsule",style:"continuous"}}overlay={<Co cornerRadius={24}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <In systemName="magnifyingglass"font={17}foregroundStyle={r.muted}/>
          <Si title={u(t,"planSearchLibrary")}prompt={u(t,"planSearchLibrary")}value={s}onChanged={c}font={16}foregroundStyle={r.fg}tint={r.accent}/>
          {s.length>0?<En action={()=>c("")}buttonStyle="plain">
              <Po frame={{width:24,height:24}}background={r.muted}clipShape="circle">
                <In systemName="xmark"font={11}fontWeight="bold"foregroundStyle="#FFFFFF"/>
              </Po>
            </En>:null}
        </Tt>
      </We>

      {f.length===0?<We alignment="center"padding={32}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
          <Qt/>
          <Ue font={14}foregroundStyle={r.muted}multilineTextAlignment="center">
            {u(t,"planNoMatchingExercise")}
          </Ue>
          <Qt/>
        </We>:<Bt palette={r}>
          <We alignment="leading"spacing={10}padding={{leading:G.pageInset,trailing:G.pageInset,top:8,bottom:28}}>
            {f.map(p=>{let y=_i(p,t),k=us(p,t),T=gs(p,t),S=[k,T].filter(Boolean).join(" · "),v=o?.has(p.id),B=Dl(p,t);return<En key={p.id}action={()=>{HapticFeedback.selection(),d&&l?l(p):a&&a(p)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                  <Tt spacing={12}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Xr radius={16}color={r.border}/>}>
                    <Po frame={{width:40,height:40}}background={m}clipShape="circle">
                      <Ue font={15}fontWeight="heavy"foregroundStyle={r.accent}>
                        {B}
                      </Ue>
                    </Po>

                    <We alignment="leading"spacing={2}>
                      <Ue font={15}fontWeight="semibold"foregroundStyle={r.fg}lineLimit={1}>
                        {y}
                      </Ue>
                      <Ue font={12}foregroundStyle={r.muted}lineLimit={1}>
                        {S||u(t,"notCategorized")}
                      </Ue>
                    </We>

                    <Qt/>

                    <Tt spacing={3}padding={{horizontal:10,vertical:7}}background={v?A:m}clipShape={{type:"capsule",style:"continuous"}}>
                      {v?<In systemName="checkmark"font={12}fontWeight="bold"foregroundStyle={r.success}/>:null}
                      <Ue font={12}fontWeight="heavy"foregroundStyle={v?r.success:r.accent}lineLimit={1}>
                        {d?v?u(t,"planAdded"):u(t,"commonAdd"):u(t,"workoutChooseExercise")}
                      </Ue>
                    </Tt>
                  </Tt>
                </En>})}
          </We>
        </Bt>}
    </We>}import{Button as On,Circle as Qf,DragGesture as Uf,GeometryReader as Ls,HStack as It,Image as Lo,LazyVGrid as Yf,RoundedRectangle as Nn,ScrollView as Xf,Spacer as Cr,Text as Ae,TextField as Er,Toggle as Jf,VStack as Gt,ZStack as Rr,useState as Mt,useEffect as Ii}from"scripting";import{Button as Kg,Circle as Zg,HStack as Ad,Image as _g,RoundedRectangle as $g,Spacer as Sd,Text as Af,TimelineCanvas as Sf,ZStack as Tf,useCallback as Bs,useEffect as bd,useRef as Is,useState as wf}from"scripting";function ed(e,n,t){return((3*e-3*n+1)*t+(-6*e+3*n))*t*t+3*e*t}function Lg(e,n,t){return(3*(3*e-3*n+1)*t+2*(-6*e+3*n))*t+3*e}function Hg(e){let n=Math.max(0,Math.min(1,e));if(n<=0)return 0;if(n>=1)return 1;let t=n;for(let r=0;r<6;r++){let o=ed(.4,.5,t)-n;if(Math.abs(o)<1e-5)break;let i=Lg(.4,.5,t);if(Math.abs(i)<1e-6)break;t=Math.max(0,Math.min(1,t-o/i))}return ed(.3,1,t)}function Cs(e){let t=1-Math.max(0,Math.min(1,e));return 1-t*t*t}function Ps(e){let n=Math.max(0,Math.min(1,e));return n<.5?4*n*n*n:1-Math.pow(-2*n+2,3)/2}function Bo(e,n,t){return e+(n-e)*t}function Og(e,n){return e<.1?Bo(.6,n*1.15,Cs(e/.1)):e<.22?Bo(n*1.15,n,Cs((e-.1)/.12)):Bo(n,n*.75,Cs((e-.22)/.78))}function Wg(e,n){return e<.3?Bo(0,n,Ps(e/.3)):e<.65?Bo(n,-n*.65,Ps((e-.3)/.35)):Bo(-n*.65,n*.35,Ps((e-.65)/.35))}function Fg(e,n){return e<.03?Math.max(0,Math.min(1,e/.03)):e<n?1:Math.max(0,Math.min(1,(1-e)/Math.max(.01,1-n)))}function td(e,n,t,r,o,i,a=Math.random){let l=(g,s)=>g+a()*(s-g);for(let g=0;g<5;g++){let s=l(-1,1),c=s<0?-1:1;e.push({id:i(),mood:n,originX:t,originY:r,x0:s*6,drift:s*78,tiltDeg:l(1,4)*c,travel:450*l(.86,1),scale:l(.78,1.05),fadeAt:l(.55,.88),durationMs:l(1400,1800),delayMs:g*250,startMs:o})}e.length>60&&e.splice(0,e.length-60)}function nd(e,n){let t=n-e.startMs-e.delayMs;if(t<0||t>=e.durationMs)return null;let r=t/e.durationMs,o=Hg(r);return{x:e.originX+e.x0+e.drift*o,y:e.originY-e.travel*o,scale:Og(o,e.scale),rotRad:Wg(o,e.tiltDeg)*Math.PI/180,opacity:Fg(o,e.fadeAt)}}function rd(e,n){let t=0;for(let r=0;r<e.length;r++){let o=e[r];n-o.startMs<o.delayMs+o.durationMs&&(e[t++]=o)}return e.length=t,e.length}import{Canvas as Xg,TimelineCanvas as Jg,useMemo as fd}from"scripting";function od(e,n,t,r,o){let i=Math.min(1,e/390,r<2?n/132:t/100),a=o*i;switch(r){case 0:return{size:a,x:e*.04+a/2,y:-a*.49,scale:i};case 1:return{size:a,x:e*.61+a/2,y:-n*.62,scale:i};case 2:return{size:a,x:e*.34+a/2,y:t*.66,scale:i};case 3:return{size:a,x:Math.max(a*.16,a/2-e*.04),y:t*.67,scale:i};default:return{size:a,x:e*.66+a/2,y:t*.55,scale:i}}}var id={good:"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",great:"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",meh:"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",sore:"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",tired:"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"};var ld={skyGreat:"#FAE0C4",skyGood:"#EEE0CA",skyMeh:"#CED3DB",skyTired:"#BEC7D3",skySore:"#C1CFE0",skyFloorMeh:.3,skyFloorSore:.5,fog:"#848E9C",fogAlpha:.95,fogEdgeAlpha:.5,rain:"#4E5C74",rainAlpha:.34,pool:"rgba(120, 152, 196, 0.30)",dropFill:"rgba(120, 152, 196, 0.75)",poolHighlight:"rgba(255, 255, 255, 0.90)",snow:"#FFFFFF",snowShadow:"rgba(60, 72, 92, 0.55)",mote:"#D86F32",glow:"#D86F32",glowAlpha:.15,leafColors:["#C9783A","#B05B2C","#7F8E4E","#D49A4E"]},zg={skyGreat:"#2E1F1A",skyGood:"#26201C",skyMeh:"#262836",skyTired:"#161C28",skySore:"#1F283A",skyFloorMeh:0,skyFloorSore:0,fog:"#C4CAE2",fogAlpha:.6,fogEdgeAlpha:.32,rain:"#C8D6EB",rainAlpha:.42,pool:"rgba(170, 200, 240, 0.34)",dropFill:"rgba(170, 200, 240, 0.75)",poolHighlight:"rgba(190, 214, 246, 0.18)",snow:"#FFFFFF",snowShadow:"rgba(0, 0, 0, 0.35)",mote:"#FFB870",glow:"#E8793A",glowAlpha:.22,leafColors:["#E08A45","#C9693A","#A3AE6C","#E6B35E"]};function dd(e){return e?ld:zg}function cd(e,n){switch(n){case"great":return e.skyGreat;case"good":return e.skyGood;case"meh":return e.skyMeh;case"tired":return e.skyTired;case"sore":return e.skySore}}function ud(e,n){return n==="great"?e===ld?.22:.28:n==="meh"?e.skyFloorMeh:n==="sore"?e.skyFloorSore:0}var Ze=44,qe=0,jr=1,Vn=2,ba=3,va=4,Jr=0,ka=1,Ta=2,wa=3;function Qg(){return{state:qe,kind:Jr,x:0,y:0,vx:0,vy:0,r:2,age:0,life:8,twinkle:2,phase:0,sink:!1,restX:0,restTimer:0,rot:0,vr:0,flip:0,vflip:0,colorIndex:0,len:12,opacity:.8,theta:0,side:1,cornerX:0,cornerY:0,cornerRadius:28,baseX:0,amp:12,freq:.6,edgeX:0}}function Kn(e){return e.seed=e.seed*16807%2147483647,(e.seed-1)/2147483646}function j(e,n,t){return n+Kn(e)*(t-n)}function xa(e){for(let n=0;n<e.length;n++)if(e[n].state===qe)return e[n];return null}function vi(e){let n=e.left+e.radius,t=e.right-e.radius;return{x0:n,x1:t,valid:t-n>24}}function ad(e,n){let{x0:t,x1:r}=vi(e),o=Math.max(0,Math.min(.999,(n-t)/Math.max(1,r-t)));return Math.floor(o*Ze)}function Ea(e,n){let{x0:t,x1:r}=vi(e);return t+(n+.5)/Ze*(r-t)}function gd(e,n=1){let t=e==="tired"?132:e==="sore"?104:e==="great"?32:e==="good"?16:0,r=e==="tired"||e==="sore"?Math.max(1,Math.round(80*n)):e==="great"?Math.max(1,Math.round(26*n)):e==="good"?Math.max(1,Math.round(9*n)):0;return{mood:e,seed:e.charCodeAt(0)*997+e.charCodeAt(1)*131+17,age:0,lastTime:null,pool:Array.from({length:t},Qg),bins:new Float32Array(Ze),gustTimer:6,gust:0,dripTimer:3,clumpTimer:3,targetMain:r,initialized:!1}}function bi(e,n,t,r){let o=xa(e.pool);if(o){if(e.mood==="great"){let i=j(e,6,12),a=Kn(e)<.4;o.state=jr,o.kind=Jr,o.r=j(e,.9,2.4),o.x=j(e,0,t),o.y=j(e,60,Math.max(80,r-40)),o.vx=j(e,-8,8),o.vy=a?j(e,10,20):j(e,-12,4),o.sink=a,o.life=i,o.age=n?j(e,0,i*.8):0,o.twinkle=j(e,1.5,3.5),o.phase=j(e,0,Math.PI*2)}else if(e.mood==="good")o.state=jr,o.kind=Jr,o.age=0,o.r=j(e,7,11.5),o.x=n?j(e,-20,t):j(e,-60,t*.55),o.y=n?j(e,-20,r*.9):j(e,-40,-14),o.vy=j(e,34,58),o.vx=j(e,12,30),o.rot=j(e,0,Math.PI*2),o.vr=j(e,-2.2,2.2),o.flip=j(e,0,Math.PI*2),o.vflip=j(e,2,4.2),o.colorIndex=Math.floor(Kn(e)*4)%4;else if(e.mood==="tired")o.state=jr,o.kind=Jr,o.age=0,o.vy=j(e,640,840),o.vx=-o.vy*.12,o.x=j(e,-20,t+110),o.y=n?j(e,-40,r):j(e,-80,-20),o.len=j(e,10,18),o.opacity=j(e,.45,1);else if(e.mood==="sore"){let i=j(e,1.2,3.3),a=j(e,-14,t+14);o.state=jr,o.kind=Jr,o.age=0,o.r=i,o.vy=16+i*13,o.baseX=a,o.x=a,o.y=n?j(e,-10,r):j(e,-30,-6),o.amp=j(e,8,22),o.freq=j(e,.4,.9),o.phase=j(e,0,Math.PI*2),o.opacity=j(e,.65,1)}}}function sd(e,n,t){let r=xa(e.pool);r&&(r.state=jr,r.kind=ka,r.age=0,r.x=n,r.y=t-1,r.vx=j(e,-70,70),r.vy=-j(e,70,150))}function Ug(e,n,t){let r=xa(e.pool);r&&(r.state=ba,r.kind=Ta,r.age=0,r.theta=0,r.side=t,r.r=j(e,1.8,2.6),r.cornerX=t<0?n.left+n.radius:n.right-n.radius,r.cornerY=n.top+n.radius,r.cornerRadius=n.radius,r.vy=0)}function Yg(e,n,t,r,o){let i=0;for(let g=t;g<r;g++)i+=e.bins[g]*.75,e.bins[g]*=.25;let a=r-t;if(a<=0)return;let l=Math.min(12,Math.round(i/3));for(let g=0;g<l;g++){let s=xa(e.pool);if(!s)return;let c=t+Math.floor(Kn(e)*a);s.state=ba,s.kind=wa,s.age=0,s.x=Ea(n,c),s.y=n.top,s.r=j(e,2.2,4.4),s.vx=o*j(e,50,95),s.vy=0,s.edgeX=o<0?n.left+4:n.right-4}}function Ca(e,n,t,r,o){let i=Math.max(.001,Math.min(.05,n));if(e.age+=i,!e.initialized&&e.targetMain>0){e.initialized=!0;for(let l=0;l<e.targetMain;l++)bi(e,!0,t,r)}let a=o?vi(o):null;if(e.mood==="great"){let l=0;for(let c=0;c<e.pool.length;c++)e.pool[c].state===Vn&&l++;let g=Math.pow(.995,i*60),s=0;for(let c=0;c<e.pool.length;c++){let d=e.pool[c];if(d.state===qe)continue;if(d.age+=i,d.state===Vn){if(!o||!a?.valid){d.state=qe;continue}d.x=Math.max(a.x0,Math.min(a.x1,o.left+d.restX)),d.y=o.top-d.r-.5,d.restTimer-=i,d.restTimer<0&&(d.state=jr,d.vy=-j(e,10,22),d.sink=!1);continue}let f=d.y;if(d.vx+=j(e,-18,18)*i,d.vx*=g,d.x+=d.vx*i,d.y+=d.vy*i,o&&a?.valid&&d.sink&&f<o.top-d.r-.5&&d.y>=o.top-d.r-.5&&d.x>a.x0&&d.x<a.x1&&l<5){d.state=Vn,d.restX=d.x-o.left,d.y=o.top-d.r-.5,d.restTimer=j(e,2.5,5),l++;continue}if(d.age>d.life||d.y>r+10||d.y<40){d.state=qe;continue}s++}for(;s<e.targetMain;s++)bi(e,!1,t,r);return}if(e.mood==="good"){if(e.gustTimer-=i,e.gustTimer<0){e.gust=1.5,e.gustTimer=j(e,7,12);for(let c=0;c<e.pool.length;c++){let d=e.pool[c];d.state===Vn&&Kn(e)<.85&&(d.state=jr,d.vx=j(e,150,230),d.vy=-j(e,40,90),d.vr=j(e,-5,5))}}e.gust=Math.max(0,e.gust-i);let l=26+Math.sin(Math.min(1,e.gust/1.5)*Math.PI)*230,g=0;for(let c=0;c<e.pool.length;c++)e.pool[c].state===Vn&&g++;let s=0;for(let c=0;c<e.pool.length;c++){let d=e.pool[c];if(d.state===qe)continue;if(d.age+=i,d.state===Vn){if(!o||!a?.valid){d.state=qe;continue}d.x=Math.max(a.x0,Math.min(a.x1,o.left+d.restX)),d.y=o.top-d.r*.28;continue}let f=d.y;if(d.vx+=(l+12*Math.sin(d.age*1.3+d.rot)-d.vx)*Math.min(1,i*1.6),d.x+=d.vx*i,d.y+=(d.vy+14*Math.sin(d.age*2.1+d.colorIndex))*i,d.rot+=d.vr*i,d.flip+=d.vflip*i,o&&a?.valid&&f<o.top-d.r*.3&&d.y>=o.top-d.r*.3&&d.x>a.x0&&d.x<a.x1&&d.vy>0&&e.gust<=0&&Kn(e)<.6&&g<6){d.state=Vn,d.restX=d.x-o.left,d.y=o.top-d.r*.28,d.rot=(Kn(e)<.5?0:Math.PI)+j(e,-.18,.18),d.flip=1.25,g++;continue}if(d.y>r+30||d.x>t+40||d.y<-80){d.state=qe;continue}s++}for(;s<e.targetMain;s++)bi(e,!1,t,r);return}if(e.mood==="tired"){let l=0;for(let g=0;g<e.pool.length;g++){let s=e.pool[g];if(s.state===qe)continue;if(s.age+=i,s.kind===ka){s.vy+=900*i,s.x+=s.vx*i,s.y+=s.vy*i,s.age>.35&&(s.state=qe);continue}if(s.kind===Ta){if(s.state===ba){s.theta+=i*3.4;let d=Math.min(Math.PI/2,s.theta),f=s.cornerRadius+1.5;s.x=s.cornerX+s.side*f*Math.sin(d),s.y=s.cornerY-f*Math.cos(d),s.theta>=Math.PI/2&&(s.state=va,s.vy=40)}else s.vy+=1300*i,s.y+=s.vy*i,s.y>r+20&&(s.state=qe);continue}let c=s.y;if(s.x+=s.vx*i,s.y+=s.vy*i,o&&c<o.top&&s.y>=o.top&&s.x>o.left+2&&s.x<o.right-2){if(s.state=qe,a?.valid&&s.x>a.x0&&s.x<a.x1){let d=ad(o,s.x);e.bins[d]+=.12,d>0&&(e.bins[d-1]+=.05),d<Ze-1&&(e.bins[d+1]+=.05)}Kn(e)<.55&&(sd(e,s.x,o.top),sd(e,s.x,o.top));continue}if(s.y>r+20){s.state=qe;continue}l++}for(;l<e.targetMain;l++)bi(e,!1,t,r);if(o&&a?.valid){let g=Math.min(.45,i*7);for(let c=0;c<2;c++)for(let d=0;d<Ze;d++){let f=e.bins[d>0?d-1:0],m=e.bins[d<Ze-1?d+1:Ze-1];e.bins[d]+=g*(f+m-2*e.bins[d])*.5}let s=0;for(let c=0;c<Ze;c++)e.bins[c]>3.4&&(e.bins[c]=3.4),s+=e.bins[c];if(s/=Ze,e.dripTimer-=i,s>.8&&e.dripTimer<0){let c=Kn(e)<.5?-1:1;Ug(e,o,c);for(let d=0;d<6;d++){let f=c<0?d:Ze-1-d;e.bins[f]=Math.max(0,e.bins[f]-.45)}e.dripTimer=Math.max(.35,1.7-s*.4)*j(e,.7,1.3)}}return}if(e.mood==="sore"){let l=0;for(let g=0;g<e.pool.length;g++){let s=e.pool[g];if(s.state===qe)continue;if(s.age+=i,s.kind===wa){s.state===ba?(s.x+=s.vx*i,s.y=(o?o.top:s.y)-s.r*.6,(!o||(s.vx<0?s.x<s.edgeX:s.x>s.edgeX))&&(s.state=va,s.vy=-20)):(s.vy+=620*i,s.x+=s.vx*.6*i,s.y+=s.vy*i,s.y>r+20&&(s.state=qe));continue}let c=s.y;if(s.y+=s.vy*i,s.baseX+=-6*i,s.x=s.baseX+s.amp*Math.sin(s.freq*e.age+s.phase),o&&a?.valid&&s.x>a.x0-4&&s.x<a.x1+4){let d=ad(o,s.x),f=o.top-e.bins[d];if(c<f&&s.y>=f){s.state=qe;let m=s.r*.8;e.bins[d]+=m,d>0&&(e.bins[d-1]+=m*.5),d<Ze-1&&(e.bins[d+1]+=m*.5);continue}}if(s.y>r+10){s.state=qe;continue}l++}for(;l<e.targetMain;l++)bi(e,!1,t,r);if(o&&a?.valid){let g=Math.min(.3,i*2.4);for(let c=0;c<Ze;c++){let d=e.bins[c>0?c-1:0],f=e.bins[c<Ze-1?c+1:Ze-1];e.bins[c]+=g*(d+f-2*e.bins[c])*.5}let s=0;for(let c=0;c<Ze;c++){let f=9*Math.min(1,(Math.min(c,Ze-1-c)+1)/5);e.bins[c]>f&&(e.bins[c]=f),e.bins[c]>s&&(s=e.bins[c])}if(e.clumpTimer-=i,(s>6.5||e.clumpTimer<0)&&s>2.5){let c=Kn(e)<.5,d=c?0:Math.round(Ze*.68),f=c?Math.round(Ze*.32):Ze;Yg(e,o,d,f,c?-1:1),e.clumpTimer=j(e,9,15)}}}}var md=[{yFrac:.16,velocity:16,alpha:.62,scaleY:1.05,phase:0},{yFrac:.44,velocity:28,alpha:.85,scaleY:1,phase:.37},{yFrac:.72,velocity:42,alpha:1,scaleY:1.25,phase:.71}],hd=[{x0:14,y0:34,size:118,ax:10,ay:8,period:9},{x0:238,y0:6,size:92,ax:8,ay:10,period:11},{x0:132,y0:150,size:150,ax:14,ay:9,period:13},{x0:-16,y0:174,size:100,ax:9,ay:10,period:10},{x0:258,y0:162,size:112,ax:10,ay:8,period:12}],Gg=[...hd.slice(0,3),{x0:-26,y0:214,size:108,ax:9,ay:12,period:10},{x0:262,y0:196,size:128,ax:12,ay:8,period:12}];function Vg(e,n,t,r,o,i,a,l){let g=l?Gg:hd,s=l?340/390:1;for(let c=0;c<g.length;c++){let d=g[c],f=c*1.7,m=2*Math.PI/d.period,A=l?null:od(n,r,o,c,d.size),p=A?.size??d.size*s,y=d.ax*(A?.scale??1)*Math.sin(i*m+f),k=d.ay*(A?.scale??1)*Math.cos(.8*i*m+f),T=A?A.x+y:(d.x0+y)*s+p/2,S=A?t+A.y+k:(d.y0+k)*s*1.24+14+p/2,v=6*Math.PI/180*Math.sin(.6*i*m+f);e.save(),e.translate(T,S),e.rotate(v),e.drawImage({image:a},-p/2,-p/2,p,p),e.restore()}}function $t(e,n){let t=e.replace("#",""),r=parseInt(t.slice(0,2),16),o=parseInt(t.slice(2,4),16),i=parseInt(t.slice(4,6),16);return`rgba(${r}, ${o}, ${i}, ${Math.max(0,Math.min(1,n)).toFixed(3)})`}function pd(e,n,t,r,o,i,a,l,g,s,c){let{width:d,height:f}=n;if(d<=0||f<=0)return;let m=dd(r),A=cd(m,t.mood),p=ud(m,t.mood);e.fillStyle=r?"#FFFFFF":"#17171F",e.fillRect(0,0,d,f);let y=e.createLinearGradient(0,0,0,f);if(y.addColorStop(0,$t(A,1)),y.addColorStop(.5,$t(A,.62)),y.addColorStop(1,$t(A,p)),e.fillStyle=y,e.fillRect(0,0,d,f),a&&i&&(e.globalAlpha=1,Vg(e,d,g,Math.min(s,g),c,t.age,i,l)),t.mood==="great"){let x=1+.04*Math.sin(t.age*.7),b=d*.84,h=70,w=340*x,D=e.createRadialGradient(b,h,0,b,h,w);D.addColorStop(0,$t(m.glow,m.glowAlpha*1.15)),D.addColorStop(1,$t(m.glow,0)),e.fillStyle=D,e.fillRect(0,0,d,f);let R=d*.34,M=f*.46,W=Math.max(360,d*.6),Q=e.createRadialGradient(R,M,0,R,M,W);Q.addColorStop(0,$t(m.glow,m.glowAlpha*.65)),Q.addColorStop(.65,$t(m.mote,m.glowAlpha*.25)),Q.addColorStop(1,$t(m.glow,0)),e.fillStyle=Q,e.fillRect(0,0,d,f),e.fillStyle=m.mote;for(let X=0;X<t.pool.length;X++){let I=t.pool[X];if(I.state===qe)continue;let J=Math.min(1,Math.min(I.age/1.2,(I.life-I.age)/1.2)),V=.55+.45*Math.sin(I.age*I.twinkle+I.phase),ee=Math.max(0,J)*(I.state===Vn?1:V);if(!(ee<=.01)&&(e.globalAlpha=ee*.24,e.beginPath(),e.arc(I.x,I.y,I.r*3.1,0,Math.PI*2),e.fill(),e.globalAlpha=ee*.92,e.beginPath(),e.arc(I.x,I.y,I.r,0,Math.PI*2),e.fill(),I.state===Vn)){let L=(.5+.5*Math.sin(I.age*5))*I.r*4;e.globalAlpha=.7,e.strokeStyle=m.mote,e.lineWidth=1,e.beginPath(),e.moveTo(I.x-L,I.y),e.lineTo(I.x+L,I.y),e.moveTo(I.x,I.y-L),e.lineTo(I.x,I.y+L),e.stroke()}}e.globalAlpha=1;return}if(t.mood==="good"){for(let x=0;x<t.pool.length;x++){let b=t.pool[x];if(b.state===qe)continue;let h=b.r;e.save(),e.translate(b.x,b.y),e.rotate(b.rot),e.scale(1,Math.max(.16,Math.abs(Math.cos(b.flip)))),e.fillStyle=m.leafColors[b.colorIndex%m.leafColors.length],e.globalAlpha=.92,e.beginPath(),e.moveTo(-h,0),e.quadraticCurveTo(0,-h*.64,h,0),e.quadraticCurveTo(0,h*.64,-h,0),e.closePath(),e.fill(),e.strokeStyle="rgba(0, 0, 0, 0.18)",e.lineWidth=.8,e.beginPath(),e.moveTo(-h*.92,0),e.lineTo(h*.8,0),e.stroke(),e.restore()}e.globalAlpha=1;return}if(t.mood==="meh"){let x=Math.min(1,t.age/1.8);for(let b=0;b<md.length;b++){let h=md[b],w=190*h.scaleY,D=f*h.yFrac+10*Math.sin(t.age*.35+h.phase*6),R=Math.min(.72,h.alpha*m.fogAlpha*x*.52),M=d+360;for(let W=0;W<5;W++){let X=((t.age*h.velocity+h.phase*M+W/5*M)%M+M)%M-180,I=165+W%2*75,J=e.createRadialGradient(X,D,0,X,D,I);J.addColorStop(0,$t(m.fog,R)),J.addColorStop(.48,$t(m.fog,R*.55)),J.addColorStop(1,$t(m.fog,0)),e.save(),e.translate(X,D),e.scale(1,w*.42/I),e.translate(-X,-D),e.fillStyle=J,e.beginPath(),e.arc(X,D,I,0,Math.PI*2),e.fill(),e.restore()}}if(o&&o.right-o.left>20){let b=(o.left+o.right)*.5,h=(o.right-o.left)*.5,w=20,D=m.fogEdgeAlpha*x*.65;e.save(),e.beginPath(),e.rect(o.left-20,o.top-60,o.right-o.left+40,62),e.clip(),e.translate(b,o.top),e.scale(1,w/h);let R=e.createRadialGradient(0,0,0,0,0,h);R.addColorStop(0,$t(m.fog,D)),R.addColorStop(.6,$t(m.fog,D*.45)),R.addColorStop(1,$t(m.fog,0)),e.fillStyle=R,e.beginPath(),e.arc(0,0,h,0,Math.PI*2),e.fill(),e.restore()}return}if(t.mood==="tired"){e.strokeStyle=m.rain,e.lineWidth=1.1,e.lineCap="round";for(let x=0;x<t.pool.length;x++){let b=t.pool[x];if(b.state!==qe){if(b.kind===Jr)e.globalAlpha=m.rainAlpha*b.opacity,e.beginPath(),e.moveTo(b.x,b.y),e.lineTo(b.x-b.vx*.022,b.y-b.vy*.022),e.stroke();else if(b.kind===ka)e.globalAlpha=m.rainAlpha*1.4*Math.max(0,1-b.age/.35),e.fillStyle=m.rain,e.beginPath(),e.arc(b.x,b.y,1.3,0,Math.PI*2),e.fill();else if(b.kind===Ta){let h=b.state===va?1.5:1.15;e.globalAlpha=1,e.fillStyle=m.dropFill,e.beginPath(),e.ellipse(b.x,b.y,b.r,b.r*h,0,0,Math.PI*2),e.fill()}}}}else if(t.mood==="sore")for(let x=0;x<t.pool.length;x++){let b=t.pool[x];if(b.state===qe)continue;let h=b.kind===wa?.95:b.opacity;e.globalAlpha=h,e.fillStyle=m.snowShadow,e.beginPath(),e.arc(b.x,b.y+.8,b.r*1.12,0,Math.PI*2),e.fill(),e.fillStyle=m.snow,e.beginPath(),e.arc(b.x,b.y,b.r,0,Math.PI*2),e.fill()}if(e.globalAlpha=1,!o)return;let{x0:k,x1:T,valid:S}=vi(o),v=t.mood==="tired";if(!S||!t.bins.some(x=>x>(v?.15:.2)))return;let B=x=>{let b=t.bins[x];if(!v)return o.top-b;if(b<=.08)return o.top;let h=.35*Math.sin(x*.7+t.age*3)*Math.min(1,b/1.5);return o.top-Math.max(.15,b+h)},C=x=>{let b=Ea(o,0),h=B(0);x?e.lineTo(b,h):e.moveTo(b,h);for(let w=1;w<Ze;w++){let D=Ea(o,w),R=B(w);e.quadraticCurveTo(b,h,(b+D)*.5,(h+R)*.5),b=D,h=R}e.lineTo(b,h)},E=o.top+(v?0:1);e.globalAlpha=v?1:.97,e.fillStyle=v?m.pool:m.snow,e.beginPath(),e.moveTo(k-3,E),C(!0),e.lineTo(T+3,E),e.closePath(),e.fill(),v&&(e.strokeStyle=m.poolHighlight,e.lineWidth=1,e.globalAlpha=.75,e.beginPath(),C(!1),e.stroke()),e.globalAlpha=1}var ki={};function Pa(e){if(e in ki)return ki[e]??null;try{let n=Data.fromBase64String(id[e]);ki[e]=n?UIImage.fromData(n):null}catch{ki[e]=null}return ki[e]??null}function Ti({mood:e,light:n=!1,paused:t=!1,poster:r=!1,showMoodEmojis:o=!0,ledgeTop:i=186,heroHeight:a=i,cardHeight:l=0,ledgeInset:g=16,ledgeRadius:s=28}){let c=fd(()=>gd(e,r?.72:1),[e,r]),d=fd(()=>o?Pa(e):null,[e,o]);function f(p){return p<120?null:{left:g,right:p-g,top:i,radius:s}}let m=r&&(e==="sore"||e==="tired"),A=m?90:1;return t?<Xg allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(p,y)=>{let k=f(y.width);if(!c.initialized){for(let T=0;T<A;T++)Ca(c,.033,y.width,y.height,k);r&&!m&&(c.age=2.6)}pd(p,y,c,n,k,d,o,r,i,a,l)}}/>:<Jg allowsHitTesting={!1}paused={t}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(p,y,k)=>{let T=c.lastTime===null?.016:Math.max(.001,Math.min(.05,k-c.lastTime));c.lastTime=k;let S=f(y.width);if(!c.initialized&&m)for(let v=0;v<A;v++)Ca(c,.033,y.width,y.height,S);Ca(c,T,y.width,y.height,S),pd(p,y,c,n,S,d,o,r,i,a,l)}}/>}function Da(e=!1){let n=Is([]),t=Is(0),[r,o]=wf(!1),i=Bs((g,s,c)=>{e||(td(n.current,g,s,c,Date.now(),()=>++t.current),o(!0))},[e]),a=Bs(()=>{o(!1)},[]),l=Bs(()=>{n.current.length=0,o(!1)},[]);return bd(()=>()=>{n.current.length=0},[]),{particlesRef:n,active:r,trigger:i,markIdle:a,clear:l}}function Ba({controller:e}){let n=Is(!1);return bd(()=>{e.active||(n.current=!1)},[e.active]),e.active?<Sf opaque={!1}allowsHitTesting={!1}paused={!e.active}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={t=>{let r=e.particlesRef.current,o=Date.now(),i=34/2;for(let l=0;l<r.length;l++){let g=r[l],s=nd(g,o);if(!s)continue;let c=Pa(g.mood);c&&(t.save(),t.globalAlpha=s.opacity,t.translate(s.x,s.y),t.rotate(s.rotRad),t.scale(s.scale,s.scale),t.drawImage({image:c},-i,-i,34,34),t.restore())}rd(r,o)===0&&!n.current&&(n.current=!0,setTimeout(()=>{e.particlesRef.current.length===0?e.markIdle():n.current=!1},0))}}/>:null}function Ei({value:e,onChanged:n,onBurst:t,barWidth:r=340,horizontalOffset:o=0,palette:i,locale:a,reduceMotion:l=!1}){let s=Math.max(0,r-20-44);return<Ad padding={{horizontal:10,vertical:6}}frame={{maxWidth:"infinity",height:56}}background={Ce(i)}clipShape={{type:"rect",cornerRadius:999,style:"continuous"}}overlay={<$g cornerRadius={999}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
      {Qr.map((c,d)=>{let f=e===c,m=e!=null&&!f,A=Pa(c),p=o+10+22+d/4*s;return<Ad key={c}frame={{maxWidth:"infinity"}}>
            {d>0?<Sd/>:null}
            <Kg action={()=>{HapticFeedback.selection();let y=f?null:c;n(y),y&&!l&&t&&t(y,p)}}buttonStyle="plain">
              <Tf frame={{width:44,height:44}}scaleEffect={f?1.15:1}opacity={m?.48:1}animation={l?void 0:{animation:Animation.smooth({duration:.18}),value:f}}>
                {f?<Zg fill={i.panel}stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:1.5}}}frame={{width:44,height:44}}allowsHitTesting={!1}/>:null}
                {A?<_g image={A}resizable={!0}scaleToFit={!0}frame={{width:32,height:32}}/>:<Af font={13}foregroundStyle={f?i.fg:i.muted}>
                    {xl(c,a)}
                  </Af>}
              </Tf>
            </Kg>
            {d<Qr.length-1?<Sd/>:null}
          </Ad>})}
    </Ad>}import{Button as Di,Canvas as Nf,DragGesture as Pd,GeometryReader as Rf,HStack as Ir,Image as Mo,ImageRenderer as Mf,RoundedRectangle as Bi,ScrollView as Lf,Spacer as Dd,Text as Nr,VStack as Ms,ZStack as Zn,useEffect as Hf,useRef as Of,useState as qn}from"scripting";function kd(e){let n=Math.max(340/e.width,544/e.height);return{width:Math.max(340,e.width*n),height:Math.max(544,e.height*n)}}var xf=[-2,-1,0,1,2],Ef=[-112,-56,0,56,112],Cf=[16,12,0,12,16],Pf=[-10,-6,0,6,10],Df=[0,1,1,1,0];function Td(e){let n=Math.max(-2,Math.min(2,e)),t=n>=1?3:n>=0?2:n>=-1?1:0,r=n-xf[t],o=i=>i[t]+(i[t+1]-i[t])*r;return{dx:o(Ef),dy:o(Cf),rotDeg:o(Pf),opacity:o(Df)}}function wd(e,n){let t=(e-50)/340,r=(n-24)/544;return Math.max(.45,Math.min(1,Math.min(t,r)))}function xd(e,n,t,r){if(r<=1)return 0;let i=t===0&&n>0||t===r-1&&n<0?.18:.55,a=e-n*i/56,l=Math.max(0,t-1)-.45,g=Math.min(r-1,t+1)+.45;return Math.max(l,Math.min(g,a))}function Ed(e,n,t,r){if(r<=1)return 0;let o=n*.55,i=e;return o<-28||t<-300?i=Math.min(r-1,e+1):(o>28||t>300)&&(i=Math.max(0,e-1)),i}function Ns(e,n,t,r,o){let i=vd(e.x,e.bottom,r,o);return vd(i.x+n,i.bottom-t,r,o)}function vd(e,n,t,r,o=10){let i=Math.max(o,340-t-o),a=Math.max(o,544-r-o);return{x:Math.max(o,Math.min(i,e)),bottom:Math.max(o,Math.min(a,n))}}var Pi={x:14,bottom:14},Rs=312;function Wf(e){let n=28;return e.some(t=>t.key==="date")&&(n+=19),e.some(t=>t.key==="name")&&(n+=28),e.some(t=>t.unit)&&(n+=32),e.some(t=>t.key==="note")&&(n+=28),Math.max(54,Math.min(260,n))}function Ff(e,n,t){let{year:r,month:o,day:i}=e,a=u(t,"homeWeekdays").split(/[,、]/)[(new Date(r,o-1,i).getDay()+6)%7],l=new Set(n.flatMap(s=>s.logs.filter(c=>c.recordMode!=="free").map(c=>c.exerciseName.trim()).filter(Boolean)));return[{key:"brand",label:"sharePosterBrand",value:u(t,"sharePosterBrandPill")},{key:"date",label:"sharePosterDate",value:u(t,"sharePosterDateLabel",{year:r,month:o,day:i,weekday:a})},{key:"name",label:"sharePosterWorkoutName",value:e.dayNames.join(" + ")||u(t,"homeDefaultRecordName")},{key:"volume",label:"sharePosterTotalVolume",value:e.setCount?Xi(Math.round(e.totalVolume)):"",unit:u(t,"workoutUnitKg")},{key:"sets",label:"sharePosterSetCount",value:e.setCount?String(e.setCount):"",unit:u(t,"homeMetricSetsUnit")},{key:"exercises",label:"sharePosterExerciseCount",value:l.size?String(l.size):"",unit:u(t,"sharePosterExercisesUnit")},{key:"free",label:"sharePosterFreeRecord",value:e.freeRecordCount?String(e.freeRecordCount):"",unit:u(t,"homeMetricItemsUnit")},{key:"duration",label:"sharePosterDuration",value:String(Math.floor(e.durationSeconds/60)),unit:u(t,"homeMetricMinutesUnit")},{key:"note",label:"sharePosterNote",value:e.userNotes.join(" · ").trim()}].filter(s=>s.value)}function Cd({kind:e,record:n,visible:t,photoImage:r,anchor:o,onAnchorChange:i,onCardDraggingChange:a,palette:l,paused:g,exporting:s=!1,onRemove:c,onPickPhoto:d}){let[f,m]=qn({x:0,y:0}),A={width:340,height:544},p=r&&e==="photo"?kd(r):null,y=t.find(h=>h.key==="brand"),k=t.filter(h=>h.unit),T=t.some(h=>h.key!=="brand"),S=l.brightness==="light",v={type:"rect",cornerRadius:18,style:"continuous"},B=h=>c?()=>c(h):void 0,C=Wf(t),E=Ns(o,f.x,f.y,Rs,C),x=544-E.bottom-C,b=T?Math.max(96,x):584;return<Zn alignment="topLeading"frame={{width:340,height:544,alignment:"topLeading"}}background={l.bg}clipShape={v}overlay={s?void 0:<Bi cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:S?"rgba(31, 26, 23, 0.08)":"rgba(242, 240, 237, 0.14)",strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}>
      {}
      {e==="photo"?r&&p?<Zn frame={A}clipped={!0}>
            <Mo image={r}resizable={!0}frame={p}/>
          </Zn>:<Zn frame={A}background={l.bg}onTapGesture={d}>
            <Mo systemName="photo"font={44}foregroundStyle={l.fg}opacity={.22}offset={{x:0,y:-64}}/>
          </Zn>:e==="mood"&&n.mood?<Ti mood={n.mood}light={S}poster={!0}showMoodEmojis={!0}paused={g||s}ledgeTop={b}ledgeInset={E.x}ledgeRadius={18}/>:<Zn alignment="topLeading"frame={{width:340,height:544,alignment:"topLeading"}}clipped={!0}>
          <Nf frame={{width:340,height:544}}allowsHitTesting={!1}draw={(h,w)=>{h.fillStyle=l.bg,h.fillRect(0,0,w.width,w.height);let D=w.width*.34,R=w.height*.4,M=h.createRadialGradient(D,R,0,D,R,220);M.addColorStop(0,S?"rgba(216, 111, 50, 0.26)":"rgba(232, 121, 58, 0.26)"),M.addColorStop(1,"rgba(216, 111, 50, 0)"),h.fillStyle=M,h.fillRect(0,0,w.width,w.height)}}/>
          <Nr font={272}fontWeight="heavy"fontWidth="condensed"kerning={-16}fixedSize={!0}lineLimit={1}foregroundStyle={l.accent}opacity={S?.42:.4}offset={{x:2,y:44}}>
            {String(n.day)}
          </Nr>
        </Zn>}

      {}
      {y?<Zn frame={{width:36,height:36}}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Bi cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:"rgba(255, 255, 255, 0.24)",strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0,0,0,0.18)",radius:6,y:2}}offset={{x:14,y:14}}onTapGesture={B("brand")}>
          <Ur size={36}palette={l}/>
        </Zn>:null}

      {}
      {e==="photo"&&r&&!s&&d?<Ir frame={{width:340}}padding={{top:14,trailing:14}}>
          <Dd/>
          <Di action={d}buttonStyle="plain">
            <Zn frame={{width:32,height:32}}background={<Ft palette={l}radius={16}/>}>
              <Mo systemName="arrow.clockwise"font={15}fontWeight="semibold"foregroundStyle={l.fg}/>
            </Zn>
          </Di>
        </Ir>:null}

      {}
      {T?<Ms alignment="leading"spacing={6}padding={{horizontal:16,vertical:14}}frame={{width:Rs,alignment:"leading"}}background={s?S?"rgba(255, 255, 255, 0.88)":"rgba(29, 29, 40, 0.88)":void 0}glassEffect={s?void 0:{glass:UIGlass.regular().tint(S?"rgba(255, 255, 255, 0.64)":"rgba(29, 29, 40, 0.56)").interactive(!0),shape:{type:"rect",cornerRadius:18,style:"continuous"}}}clipShape={v}overlay={<Bi cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:S?"rgba(31, 26, 23, 0.07)":"rgba(255, 255, 255, 0.18)",strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:S?"rgba(0, 0, 0, 0.10)":"rgba(0, 0, 0, 0.38)",radius:18,y:10}}offset={{x:E.x,y:x}}highPriorityGesture={i?Pd({minDistance:6}).onChanged(h=>{a?.(!0),m({x:h.translation.width,y:h.translation.height})}).onEnded(h=>{let w=Ns(o,h.translation.width,h.translation.height,Rs,C);i(w),m({x:0,y:0}),a?.(!1)}):void 0}>
          {t.filter(h=>h.key==="date"||h.key==="name").map(h=><Nr key={h.key}font={h.key==="date"?12:20}lineLimit={2}foregroundStyle={h.key==="date"?l.muted:l.fg}fontWeight="heavy"onTapGesture={B(h.key)}>
                {h.value}
              </Nr>)}
          {k.length?<Ir alignment="bottom"spacing={10}>
              {k.map(h=><Ir key={h.key}alignment="bottom"spacing={2}onTapGesture={B(h.key)}>
                  <Nr font={k.length>4?17:21}lineLimit={1}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={l.fg}>
                    {h.value}
                  </Nr>
                  <Nr font={10.5}fontWeight="bold"lineLimit={1}foregroundStyle={l.muted}padding={{bottom:2}}>
                    {h.unit??""}
                  </Nr>
                </Ir>)}
            </Ir>:null}
          {t.filter(h=>h.key==="note").map(h=><Nr key={h.key}font={13}lineLimit={3}foregroundStyle={l.fg}onTapGesture={B(h.key)}>
                {h.value}
              </Nr>)}
        </Ms>:null}
    </Zn>}function Bd({record:e,sessions:n,locale:t,palette:r,onClose:o,paused:i}){let a=e.mood?["date","mood","photo"]:["date","photo"],[l,g]=qn(e.mood?1:0),[s,c]=qn(0),[d,f]=qn(!1),[m,A]=qn({mood:[],date:[],photo:[]}),[p,y]=qn({mood:Pi,date:Pi,photo:Pi}),[k,T]=qn(null),[S,v]=qn(""),[B,C]=qn(!1),[E,x]=qn(!1),b=Of(!1);Hf(()=>{b.current=!1},[l]);let h=a[l]??a[0],w=Ff(e,n,t),D=m[h]??[],R=w.filter(L=>!D.includes(L.key)),M=r.brightness==="light";function W(L){let Z=Math.max(0,Math.min(a.length-1,L));Z!==l&&(HapticFeedback.selection(),g(Z),f(!1),C(!1),v(""))}function Q(L){HapticFeedback.selection(),C(!1),v(""),A(Z=>{let U=Z[h]??[],Ie=U.includes(L)?U.filter(K=>K!==L):[...U,L];return{...Z,[h]:Ie}})}async function X(){try{let L=await Photos.pick({limit:1});if(L&&L.length>0){let Z=await L[0].uiImage();Z&&Z.width>0&&Z.height>0&&(T(Z),C(!1),v(""))}}catch{v(be(t,"未选择照片","No photo selected","写真が選択されていません"))}}async function I(){if(E||h==="photo"&&!k)return;x(!0),C(!1),v("");let L=!1;try{let Z=await Mf.toUIImage(<Cd kind={h}record={e}visible={R}photoImage={k}anchor={p[h]??Pi}palette={r}paused={!0}exporting={!0}/>,{scale:1080/340}),U=Data.fromPNG(Z);if(!U){v(be(t,"无法生成海报图片","Couldn't create the poster image","ポスター画像を生成できませんでした"));return}if(L=!0,!await Photos.savePhoto(U))throw new Error(be(t,"相册未能保存这张图片","Photos couldn't save this image","写真に画像を保存できませんでした"));C(!0)}catch(Z){let U=L?Photos.authorizationStatus("addOnly"):null;if(U==="denied"||U==="restricted")v(be(t,"请在系统设置中允许 Scripting 添加照片","Allow Scripting to add photos in system settings","システム設定でScriptingによる写真の追加を許可してください"));else{let Ie=Z instanceof Error?Z.message:String(Z),K=L?be(t,"保存到相册失败","Couldn't save to Photos","写真への保存に失敗しました"):be(t,"生成海报失败","Couldn't render the poster","ポスターの生成に失敗しました");v(`${K}：${Ie}`)}return}finally{x(!1)}HapticFeedback.lightImpact()}let J=s!==0?xd(l,s,l,a.length):l,V=a.map((L,Z)=>({k:L,idx:Z,absDist:Math.abs(Z-J)})).sort((L,Z)=>Z.absDist-L.absDist),ee=E||h==="photo"&&!k;return<Ms spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
      {}
      <Ir padding={{horizontal:20,top:14,bottom:8}}frame={{maxWidth:"infinity"}}>
        <Di action={o}buttonStyle="plain">
          <Mo systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={r.fg}/>
        </Di>

        <Dd/>

        <Di action={I}disabled={ee}buttonStyle="plain">
          <Ir spacing={6}padding={{leading:13,trailing:17}}frame={{height:40}}background={<Ft palette={r}radius={20}/>}opacity={ee?.42:1}>
            <Mo systemName={B?"checkmark":"arrow.down.to.line"}font={15}fontWeight="bold"foregroundStyle={B?r.success:r.fg}/>
            <Nr font={15}fontWeight="heavy"foregroundStyle={r.fg}>
              {E?u(t,"sharePosterSaving"):B?u(t,"sharePosterSavedSemantics"):u(t,"sharePosterSaveShort")}
            </Nr>
          </Ir>
        </Di>
      </Ir>

      {}
      <Rf frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        {L=>{let Z=wd(L.size.width,L.size.height);return<Zn frame={{width:L.size.width,height:L.size.height}}background="rgba(0,0,0,0.001)"gesture={Pd({minDistance:8}).onChanged(U=>{b.current||(d&&f(!1),c(U.translation.width))}).onEnded(U=>{if(b.current)return;let Ie=Ed(l,U.translation.width,U.velocity?.width??0,a.length);c(0),W(Ie)})}>
              {V.map(({k:U,idx:Ie})=>{let K=Ie===l,Xt=Td(Ie-J),Un=d&&!K?Xt.dx*.3:Xt.dx,Bn=d&&!K?Xt.dy*.5:Xt.dy,O=d&&!K?Xt.rotDeg*.4:Xt.rotDeg,_=K&&d?Z*1.06:Z,Re=m[U]??[],Pe=w.filter($=>!Re.includes($.key));return<Zn key={U}offset={{x:Un*Z,y:Bn*Z}}opacity={Xt.opacity}animation={s===0&&!i?{animation:Animation.spring({response:.34,dampingFraction:.72}),value:`${l}-${d}`}:void 0}onTapGesture={K?()=>{U==="photo"&&!k?X():f(!d)}:d?()=>f(!1):()=>W(Ie)}>
                    <Zn rotationEffect={O}shadow={{color:M?"rgba(0,0,0,0.16)":"rgba(0,0,0,0.52)",radius:K?28:16,y:K?14:8}}>
                      <Zn scaleEffect={_}>
                        <Cd kind={U}record={e}visible={Pe}photoImage={k}anchor={p[U]??Pi}onAnchorChange={K?$=>{C(!1),v(""),y(Ge=>({...Ge,[U]:$}))}:void 0}onCardDraggingChange={K?$=>{b.current=$}:void 0}palette={r}paused={i||!K}onRemove={K?Q:void 0}onPickPhoto={K&&U==="photo"?X:void 0}/>
                      </Zn>
                    </Zn>
                  </Zn>})}
            </Zn>}}
      </Rf>

      {}
      <Ms spacing={10}padding={{horizontal:20,top:6,bottom:22}}frame={{maxWidth:"infinity",minHeight:76}}>
        {a.length>1?<Ir spacing={6}>
            {a.map((L,Z)=>{let U=Z===l;return<Di key={L}action={()=>W(Z)}buttonStyle="plain">
                  <Bi cornerRadius={999}fill={r.fg}opacity={U?.65:.22}frame={{width:U?16:5,height:5}}/>
                </Di>})}
          </Ir>:null}

        {S?<Nr font={12}foregroundStyle={r.danger}>
            {S}
          </Nr>:null}

        {D.length>0?<Lf axes="horizontal"frame={{height:36}}>
          <Ir spacing={6}>
            {w.filter(L=>D.includes(L.key)).map(L=><Di key={L.key}buttonStyle="plain"action={()=>Q(L.key)}>
                  <Ir spacing={3}padding={{leading:12,trailing:10}}frame={{height:30}}clipShape={{type:"capsule",style:"continuous"}}overlay={<Bi cornerRadius={999}fill="clear"stroke={{shapeStyle:M?"rgba(31,26,23,0.14)":"rgba(242,240,237,0.14)",strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                    <Nr font={13}fontWeight="bold"foregroundStyle={r.muted}>
                      {u(t,L.label)}
                    </Nr>
                    <Mo systemName="plus"font={11}fontWeight="bold"foregroundStyle={r.muted}/>
                  </Ir>
                </Di>)}
          </Ir>
          </Lf>:null}
      </Ms>
    </Ms>}var Gf=Array.from({length:7},()=>({size:{type:"flexible",min:0,max:"infinity"},spacing:0,alignment:"center"}));function Na(e){return String(e).padStart(2,"0")}function Vf(e,n){return new Date(e,n,0).getDate()}function Nd({dataRevision:e,selectedDateKey:n,onSelectDate:t,openPosterRequested:r,onOpenPosterRequestHandled:o,activeSessionSummary:i,showCalendar:a,onToggleShowCalendar:l,repo:g,locale:s,palette:c,weatherPaused:d,onOpenActiveWorkout:f,onDataChanged:m}){let[A,p]=n.split("-").map(Number),[y,k]=Mt(A||new Date().getFullYear()),[T,S]=Mt(p||new Date().getMonth()+1),[v,B]=Mt(!1),[C,E]=Mt(!1),[x,b]=Mt(!1);Ii(()=>{r&&(b(!0),o())},[r]);let[h,w]=Mt(()=>new Map),[D,R]=Mt(()=>new Map),[M,W]=Mt(null),[Q,X]=Mt(""),[I,J]=Mt(0),V=y===A&&T===p;Ii(()=>{let q=!0;return X(""),g.getMonthRecords(A,p).then(Me=>{q&&w(Me)}).catch(Me=>{q&&X(String(Me))}),()=>{q=!1}},[g,A,p,e,I]),Ii(()=>{if(V||!a)return;let q=!0;return g.getMonthRecords(y,T).then(Me=>{q&&R(Me)}).catch(Me=>{q&&X(String(Me))}),()=>{q=!1}},[g,y,T,V,a,e,I]);let ee=u(s,"homeWeekdays").split(/[,、]/),L=Number(n.slice(-2)),Z=ee[(new Date(A,p-1,L).getDay()+6)%7],U=h.get(n)??null,Ie=wn(Math.floor(Date.now()/1e3)),K=Vf(y,T),Un=(new Date(y,T-1,1).getDay()+6)%7,Bn=[];for(let q=0;q<Un;q++)Bn.push(null);for(let q=1;q<=K;q++)Bn.push(q);for(;Bn.length<42;)Bn.push(null);function O(q){let Me=T+q,ze=y;Me<1?(Me=12,ze-=1):Me>12&&(Me=1,ze+=1),k(ze),S(Me)}let _=!U?.mood&&!a;if(Ii(()=>{if(!_)return;let q=!0;return g.latestMood(new Date).then(Me=>{q&&W(Me)}).catch(Me=>{q&&X(String(Me))}),()=>{q=!1}},[g,_,Ie,e,I]),Q)return<On title={`${Q} ↻`}action={()=>J(q=>q+1)}/>;if(C||x)return<Kf paused={d}key={n}dateKey={n}repo={g}locale={s}palette={c}record={U}poster={x}onPoster={b}onClose={()=>{E(!1),b(!1)}}onChanged={m}/>;let Re=U?.mood??(_?M:null),Pe=n>Ie,$=!!(i&&n===Ie),Ge=!!U,Kt=Ge||$,zr=!Pe||Kt,vr=u(s,"homeDateMonthDayWeekday",{month:p,day:L,weekday:Z}),Uo=$?` · ${u(s,"homeInProgress")}`:U?.incomplete?` · ${u(s,"homeIncomplete")}`:"",bo=Kt?U?.dayNames.join(" · ")||i?.dayName||u(s,"homeDefaultRecordName"):u(s,"homeRest"),te=U?.userNotes?.filter(q=>q.trim().length>0).join(" · ")??"",vo=!!(U&&U.setCount===0&&U.freeRecordCount>0),[Se,Pt]=Ie.split("-").map(Number),Yn=n!==Ie||T!==Pt||y!==Se,Br=12;return<Ls frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {q=>{let Me=q.size.width,ze=q.size.height,Ve=Math.min(132,ze*.2),St=Math.max(0,Math.min(40,(Me-2*(G.pageInset+16))/7));return<Rr>
          <Rr frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={c.bg}ignoresSafeArea={{regions:"container",edges:"all"}}allowsHitTesting={!1}>
            {Re&&!a?<Ti key={Re}light={c.brightness==="light"}mood={Re}paused={d}showMoodEmojis={a}ledgeTop={ze+q.safeAreaInsets.top}ledgeInset={G.pageInset}/>:null}
          </Rr>
          <Xf tint={c.accent}frame={{maxWidth:"infinity",maxHeight:"infinity"}}ignoresSafeArea={{regions:"container",edges:"top"}}>
            <Rr alignment="topLeading"frame={{width:Me,minHeight:ze,alignment:"topLeading"}}>
              {a?<Ae font={Math.min(284,Me*.66,Ve*2.15)}fontWeight="black"fontWidth="condensed"fixedSize={!0}foregroundStyle={Kt?c.accent:c.fg}opacity={Re?0:Kt?.32:.07}monospacedDigit={!0}frame={{height:Ve*2}}offset={{x:-6,y:26+q.safeAreaInsets.top}}allowsHitTesting={!1}>
                  {String(L)}
                </Ae>:null}
              <Gt alignment="leading"spacing={G.componentGap}padding={{horizontal:G.pageInset,top:Br+q.safeAreaInsets.top,bottom:28}}frame={{width:Me,alignment:"topLeading"}}>
                <Gt frame={{height:a?Ve:44}}/>

                {}
                {a?<Gt alignment="leading"spacing={0}padding={{horizontal:20,vertical:18}}frame={{maxWidth:"infinity",alignment:"leading"}}background={<Rr>
                          <Ls allowsHitTesting={!1}>
                            {({size:N})=>{if(!Re)return<Gt/>;let we=(Me-N.width)/2,Ne=ze*.4;return<Rr frame={{width:Me,height:Ne+ze}}offset={{x:-we,y:-Ne}}>
                                  <Ti mood={Re}light={c.brightness==="light"}paused={d}ledgeTop={Ne}heroHeight={Ve}cardHeight={N.height}ledgeInset={we}/>
                                </Rr>}}
                          </Ls>
                        <Ft palette={c}radius={28}showMood={!!Re}/>
                      </Rr>}onTapGesture={Ge?()=>E(!0):$?f:void 0}onLongPressGesture={Ge?()=>b(!0):void 0}>
            <Ae font={12}fontWeight="heavy"foregroundStyle={c.muted}>
              {`${vr}${Uo}`}
            </Ae>

            {zr?<Gt alignment="leading"spacing={14}padding={{top:6}}frame={{maxWidth:"infinity",alignment:"leading"}}>
                <Ae font={24}fontWeight="heavy"lineLimit={2}foregroundStyle={Kt?c.fg:c.muted}>
                  {bo}
                </Ae>

                {U?<It alignment="bottom"spacing={20}>
                    {vo?null:<It alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={c.fg}>
                          {Xi(U.totalVolume)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={c.muted}padding={{bottom:3}}>
                          {u(s,"workoutUnitKg")}
                        </Ae>
                      </It>}
                    {vo?null:<It alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={c.fg}>
                          {String(U.setCount)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={c.muted}padding={{bottom:3}}>
                          {u(s,"homeMetricSetsUnit")}
                        </Ae>
                      </It>}
                    {U.freeRecordCount>0?<It alignment="bottom"spacing={4}>
                        <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={c.fg}>
                          {String(U.freeRecordCount)}
                        </Ae>
                        <Ae font={13}fontWeight="heavy"foregroundStyle={c.muted}padding={{bottom:3}}>
                          {u(s,"homeMetricItemsUnit")}
                        </Ae>
                      </It>:null}
                    <It alignment="bottom"spacing={4}>
                      <Ae font={30}fontWeight="heavy"monospacedDigit={!0}foregroundStyle={c.fg}>
                        {String(Math.floor(U.durationSeconds/60))}
                      </Ae>
                      <Ae font={13}fontWeight="heavy"foregroundStyle={c.muted}padding={{bottom:3}}>
                        {u(s,"homeMetricMinutesUnit")}
                      </Ae>
                    </It>
                  </It>:null}

                {te.length>0?<It padding={{horizontal:14}}frame={{maxWidth:"infinity",height:40,alignment:"leading"}}background={c.segmentedTrack}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                    <Ae font={13}fontWeight="semibold"lineLimit={1}foregroundStyle={c.fg}>
                      {te}
                    </Ae>
                  </It>:null}
              </Gt>:null}
                  </Gt>:null}

                {v?<Ai glass={!!Re}palette={c}>
              <Jf title={u(s,"homeCalendar")}value={a}onChanged={l}/>
            </Ai>:null}

          {a?<Gt spacing={0}contentShape={{type:"rect",cornerRadius:26}}simultaneousGesture={Uf({minDistance:14,coordinateSpace:"global"}).onEnded(({translation:N,velocity:we})=>{let Ne=N.width;Math.abs(Ne)<Math.max(14,Math.abs(N.height)*1.5)||!(Math.sign(Ne)*we.width>400)&&Math.abs(Ne)<St*1.2||(HapticFeedback.selection(),O(Ne<0?1:-1))})}>
            <Ai glass={!1}radius={26}padding={16}palette={c}>
              <It spacing={10}frame={{minHeight:28}}>
                <Ae font={18}fontWeight="heavy"fontWidth="condensed"foregroundStyle={c.fg}>
                  {u(s,"homeMonthTitle",{year:y,month:T})}
                </Ae>
                <Cr/>
                {Yn?<On action={()=>{HapticFeedback.selection();let N=new Date;k(N.getFullYear()),S(N.getMonth()+1),t(Ie)}}buttonStyle="plain">
                    <Ae font={12}fontWeight="heavy"foregroundStyle={c.fg}padding={{horizontal:12,vertical:6}}background={c.panel}clipShape={{type:"capsule",style:"continuous"}}overlay={<Nn cornerRadius={999}fill="clear"stroke={{shapeStyle:c.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                      {u(s,"homeToday")}
                    </Ae>
                  </On>:null}
                <It spacing={14}>
                  <On action={()=>{HapticFeedback.selection(),O(-1)}}buttonStyle="plain">
                    <Lo systemName="chevron.left"font={14}foregroundStyle={c.muted}/>
                  </On>
                  <On action={()=>{HapticFeedback.selection(),O(1)}}buttonStyle="plain">
                    <Lo systemName="chevron.right"font={14}foregroundStyle={c.muted}/>
                  </On>
                </It>
              </It>

              <Yf columns={Gf}spacing={0}padding={{top:6}}frame={{maxWidth:"infinity"}}>
                {ee.map(N=><Ae key={`wd-${N}`}font={12}fontWeight="bold"foregroundStyle={c.subtle}frame={{height:22}}>
                    {N.trim()}
                  </Ae>)}
                {Bn.map((N,we)=>{if(N==null)return<Ae key={`e-${we}`}frame={{width:St,height:46}}>{" "}</Ae>;let Ne=`${y}-${Na(T)}-${Na(N)}`,Dt=Ne===n,qt=Ne===Ie,Wt=Ne>Ie,Mn=(V?h:D).get(Ne),Xn=!!(Mn&&(Mn.sessionCount>0||Mn.setCount>0||Mn.freeRecordCount>0));return<On key={Ne}action={()=>{Dt||(HapticFeedback.selection(),t(Ne))}}buttonStyle="plain"frame={{height:46}}>
                      <Rr frame={{width:St,height:St}}background={Dt?c.fg:"clear"}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}overlay={!Dt&&qt?<Nn cornerRadius={12}style="continuous"fill="clear"stroke={{shapeStyle:c.brightness==="light"?"rgba(31, 26, 23, 0.40)":"rgba(242, 240, 237, 0.40)",strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>:void 0}>
                        <Ae font={15}fontWeight={Dt||qt?"heavy":"semibold"}foregroundStyle={Dt?c.bg:Wt?c.subtle:c.fg}monospacedDigit={!0}>
                          {String(N)}
                        </Ae>
                        {!Dt&&Xn?<Gt frame={{maxHeight:"infinity"}}padding={{bottom:4}}>
                            <Cr/>
                            <Qf fill={c.accent}frame={{width:5,height:5}}/>
                          </Gt>:null}
                      </Rr>
                    </On>})}
              </Yf>
            </Ai>
            </Gt>:null}

          {i?<On action={f}buttonStyle="plain">
              <Ai glass={!!Re}palette={c}>
                <It>
                  <Lo systemName="bolt.fill"foregroundStyle={c.accent}/>
                  <Ae font={Gn.cardTitle}fontWeight="bold"foregroundStyle={c.fg}>
                    {`${u(s,"homeInProgress")} · ${i.dayName}`}
                  </Ae>
                  <Cr/>
                  <Ae font={Gn.bodyMuted}fontWeight="semibold"foregroundStyle={c.accent}>
                    {be(s,"继续 ›","Resume ›","続ける ›")}
                  </Ae>
                </It>
                <Ae font={Gn.bodyMuted}foregroundStyle={c.muted}monospacedDigit={!0}>
                  {be(s,`已完成 ${i.doneSets} / ${i.totalSets} 组`,`${i.doneSets} / ${i.totalSets} sets done`,`${i.doneSets} / ${i.totalSets} セット完了`)}
                </Ae>
              </Ai>
            </On>:null}
            </Gt>
            <It padding={{top:Br+q.safeAreaInsets.top,horizontal:G.pageInset}}>
              <Cr/>
              <On action={()=>{HapticFeedback.selection(),B(!v)}}buttonStyle="plain">
                <Rr frame={{width:44,height:44}}>
                  <Lo systemName="gearshape"font={19}foregroundStyle={c.muted}/>
                </Rr>
              </On>
            </It>
          </Rr>
        </Xf>
        </Rr>}}
    </Ls>}function Kf({paused:e,dateKey:n,repo:t,locale:r,palette:o,record:i,poster:a,onPoster:l,onClose:g,onChanged:s}){let[c,d]=Mt(null),[f,m]=Mt("");async function A(){try{let k=await t.listSessionsForDate(n);d(k),k.length||g()}catch(k){m(String(k))}}if(Ii(()=>{A()},[n]),!c||f)return<Gt spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
        <On title={be(r,"返回","Back","戻る")}action={()=>{l(!1),g()}}/>
        <Ae foregroundStyle={o.muted}>
          {f||be(r,"正在读取训练记录…","Loading workout records…","トレーニング記録を読み込み中…")}
        </Ae>
      </Gt>;let p=c.find(k=>k.session.mood)?.session.mood??null,y=i?{...i,mood:i.mood??p}:null;return a&&y?<Bd paused={e}record={y}sessions={c}locale={r}palette={o}onClose={()=>l(!1)}/>:<Zf paused={e}dateKey={n}sessions={c}repo={t}locale={r}palette={o}onClose={g}onOpenPoster={i?()=>l(!0):void 0}onChanged={async()=>{await Promise.all([A(),s()])}}/>}function Ia(e){let n=new Date(e*1e3);return{h:Na(n.getHours()),m:Na(n.getMinutes())}}function Id(e,n,t){let r=new Date(e*1e3),o=Math.max(0,Math.min(23,parseInt(n,10)||0)),i=Math.max(0,Math.min(59,parseInt(t,10)||0));return r.setHours(o,i,0,0),Math.floor(r.getTime()/1e3)}function Zf({paused:e=!1,dateKey:n,sessions:t,repo:r,locale:o,palette:i,onClose:a,onOpenPoster:l,onChanged:g}){let[s,c]=Mt(""),[d]=Mt(()=>({busy:!1})),[f,m]=Mt(!1),[A,p]=Mt({}),[y,k]=Mt({}),T=Da(e);function S(w){if(A[w.id])return A[w.id];let D=Ia(w.startedAt),R=Ia(w.endedAt??w.startedAt);return{startH:D.h,startM:D.m,endH:R.h,endM:R.m,note:w.note,mood:w.mood}}function v(w,D){let R=S(w);p(M=>({...M,[w.id]:{...R,...D}}))}function B(w){return y[w.id]?y[w.id]:{weight:w.hasActualValues&&w.actualWeight==null?"":String(w.weight),reps:w.hasActualValues&&w.actualReps==null?"":String(w.reps),duration:w.hasActualValues&&w.actualDurationSeconds==null?"":String(w.durationSeconds),rest:w.restSeconds!=null?String(w.restSeconds):"",note:w.note}}function C(w,D){let R=B(w);k(M=>({...M,[w.id]:{...R,...D}}))}async function E(){if(!d.busy){d.busy=!0,m(!0),c("");try{let w=[];for(let{session:D,logs:R}of t){if(D.endedAt==null)continue;let M={sessionId:D.id,logs:[]},W=A[D.id];if(W){let Q=Id(D.startedAt,W.startH,W.startM),X=D.endedAt!=null?Id(Q,W.endH,W.endM):null;if(X!=null&&X<Q){let ee=new Date(X*1e3);ee.setDate(ee.getDate()+1),X=Math.floor(ee.getTime()/1e3)}let I=Ia(D.startedAt),J=Ia(D.endedAt),V=I.h!==W.startH||I.m!==W.startM||J.h!==W.endH||J.m!==W.endM;if(![W.startH,W.endH,W.startM,W.endM].every((ee,L)=>/^\d{1,2}$/.test(ee)&&Number(ee)<(L<2?24:60)))throw new Error(be(o,"请检查起止时间","Check workout times","時刻を確認してください"));M.meta={startedAt:V?Q:D.startedAt,endedAt:V?X:D.endedAt,note:W.note,mood:W.mood}}for(let Q of R){if(!y[Q.id])continue;let X=B(Q),I=(L,Z=!1)=>{let U=L.trim();if(!U)return null;if(!(Z?/^\d+(\.\d+)?$/:/^\d+$/).test(U)||Number(U)>Number.MAX_SAFE_INTEGER)throw new Error(`${Q.exerciseName}: ${be(o,"请检查数值","Invalid number","数値を確認してください")}`);return Number(U)},J=I(X.weight,!0),V=I(X.reps),ee=I(X.duration);M.logs.push({...Q,weight:J??0,reps:V??0,durationSeconds:ee??0,actualWeight:J,actualReps:Q.recordMode==="free"?null:V,actualDurationSeconds:Q.recordMode==="free"?ee:null,restSeconds:I(X.rest),note:X.note,noteEdited:Q.noteEdited||X.note!==Q.note})}(M.meta||M.logs.length)&&w.push(M)}await r.saveHistory(w),p({}),k({}),HapticFeedback.lightImpact(),await g()}catch(w){c(String(w))}finally{d.busy=!1,m(!1)}}}let[,x,b]=n.split("-"),h=be(o,`${Number(x)}月${Number(b)}日训练记录`,`${Number(x)}/${Number(b)} Workout`,`${Number(x)}月${Number(b)}日の記録`);return<Ls frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {w=>{let D=w.size.width,R=Math.max(0,D-(G.pageInset+18)*2);return<Rr alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={i.bg}>
            <Gt spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={i.bg}>
      {}
      <It spacing={14}padding={{horizontal:G.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={i.bg}>
        <On action={a}buttonStyle="plain">
          <Lo systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={i.fg}/>
        </On>
        <Cr/>
        <Ae font={17}fontWeight="bold"foregroundStyle={i.fg}>
          {h}
        </Ae>
        <Cr/>
        {l?<On action={l}buttonStyle="plain">
            <Lo systemName="square.and.arrow.up"font={17}foregroundStyle={i.fg}/>
          </On>:null}
        <On action={E}disabled={f}buttonStyle="plain">
          <Ae font={15}fontWeight="bold"foregroundStyle={f?i.muted:i.accent}>
            {f?u(o,"homeSaving"):be(o,"保存","Save","保存")}
          </Ae>
        </On>
      </It>

      {s?<Ae foregroundStyle={i.danger}>{s}</Ae>:null}
      <Bt palette={i}>
        <Gt disabled={f}alignment="leading"spacing={G.componentGap}padding={{horizontal:G.pageInset,top:4,bottom:36}}>
          {t.map(({session:M,logs:W})=>{if(M.endedAt==null)return<Ae key={M.id}foregroundStyle={i.muted}>{be(o,"进行中的训练请返回训练页修改","Edit ongoing sessions in Workout","進行中の記録はトレーニング画面で編集してください")}</Ae>;let Q=S(M),X=[];for(let I of W){let J=`${I.actionIndex}:${I.exerciseName}`,V=X.find(ee=>ee.key===J);V?V.logs.push(I):X.push({key:J,name:I.exerciseName,logs:[I]})}return<Ai key={M.id}radius={24}padding={18}palette={i}>
                {}
                <It spacing={6}>
                  <Er title="HH"prompt="00"value={Q.startH}onChanged={I=>v(M,{startH:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Nn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                  <Ae font={15}fontWeight="bold"foregroundStyle={i.muted}>
                    :
                  </Ae>
                  <Er title="MM"prompt="00"value={Q.startM}onChanged={I=>v(M,{startM:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Nn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                  {M.endedAt!=null?<It spacing={6}>
                      <Ae font={15}fontWeight="bold"foregroundStyle={i.fg}padding={{horizontal:2}}>
                        -
                      </Ae>
                      <Er title="HH"prompt="00"value={Q.endH}onChanged={I=>v(M,{endH:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Nn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                      <Ae font={15}fontWeight="bold"foregroundStyle={i.muted}>
                        :
                      </Ae>
                      <Er title="MM"prompt="00"value={Q.endM}onChanged={I=>v(M,{endM:I})}keyboardType="numberPad"font={15}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38,height:34}}background={i.elevated}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}overlay={<Nn cornerRadius={10}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}/>
                    </It>:null}
                  <Cr/>
                </It>

                {}
                <Ei value={Q.mood}onChanged={I=>v(M,{mood:I})}onBurst={(I,J)=>T.trigger(I,J,140)}barWidth={R}horizontalOffset={G.pageInset+18}palette={i}locale={o}reduceMotion={e}/>

                {}
                <Er title={be(o,"训练备注","Workout Note","トレーニングメモ")}prompt={be(o,"训练备注","Workout note","トレーニングメモ")}value={Q.note}onChanged={I=>v(M,{note:I})}font={14}foregroundStyle={i.fg}padding={{vertical:4}}/>

                {}
                {W.length===0?<Gt alignment="leading"spacing={8}padding={{top:6}}>
                    <Ae font={13}foregroundStyle={i.muted}>
                      {be(o,"该场次暂无组记录。","No sets logged yet.","まだセット記録がありません。")}
                    </Ae>

                  </Gt>:<Gt alignment="leading"spacing={16}padding={{top:4}}frame={{maxWidth:"infinity"}}>
                    {X.map((I,J)=><Gt key={I.key}alignment="leading"spacing={10}frame={{maxWidth:"infinity",alignment:"leading"}}>
                        {J>0?<Nn cornerRadius={0}fill={i.border}frame={{maxWidth:"infinity",height:.5}}/>:null}
                        <It frame={{maxWidth:"infinity"}}>
                          <Ae font={18}fontWeight="heavy"foregroundStyle={i.fg}>
                            {Ln(I.name,o)}
                          </Ae>
                          <Cr/>
                          <Ae font={12}foregroundStyle={i.muted}monospacedDigit={!0}>
                            {be(o,`${I.logs.length} 组记录`,`${I.logs.length} sets`,`${I.logs.length} セット`)}
                          </Ae>
                        </It>

                        {I.logs.map(V=>{let ee=B(V);return<Gt key={V.id}alignment="leading"spacing={8}padding={12}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(i)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Nn cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.75}}}allowsHitTesting={!1}/>}>
                              <It spacing={8}>
                                <Ae font={13}fontWeight="heavy"foregroundStyle={i.fg}monospacedDigit={!0}padding={{horizontal:10,vertical:6}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Nn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  {String(V.setIndex)}
                                </Ae>

                                <It spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Nn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Er title="kg"prompt="0"value={ee.weight}onChanged={L=>C(V,{weight:L})}keyboardType="decimalPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:42}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {u(o,"workoutUnitKg")}
                                  </Ae>
                                </It>

                                <Ae font={13}foregroundStyle={i.muted}>
                                  ×
                                </Ae>

                                <It spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Nn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Er title={V.recordMode==="free"?"s":"reps"}prompt="0"value={V.recordMode==="free"?ee.duration:ee.reps}onChanged={L=>V.recordMode==="free"?C(V,{duration:L}):C(V,{reps:L})}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:34}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {V.recordMode==="free"?u(o,"workoutUnitSeconds"):u(o,"workoutUnitReps")}
                                  </Ae>
                                </It>

                                <It spacing={4}padding={{horizontal:10,vertical:5}}background={i.elevated}clipShape={{type:"rect",cornerRadius:8,style:"continuous"}}overlay={<Nn cornerRadius={8}style="continuous"fill="clear"stroke={{shapeStyle:i.border,strokeStyle:{lineWidth:.5}}}allowsHitTesting={!1}/>}>
                                  <Er title="rest"prompt="0"value={ee.rest}onChanged={L=>C(V,{rest:L})}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38}}/>
                                  <Ae font={12}foregroundStyle={i.muted}>
                                    {u(o,"workoutUnitSeconds")}
                                  </Ae>
                                </It>

                                <Cr/>
                              </It>

                              <Er title={be(o,"备注","Note","メモ")}prompt={be(o,"备注","Note","メモ")}value={ee.note}onChanged={L=>C(V,{note:L})}font={13}foregroundStyle={i.fg}/>
                            </Gt>})}
                      </Gt>)}
                  </Gt>}

                <Gt padding={{top:10}}frame={{maxWidth:"infinity"}}>
                  <Eo title={be(o,"按住删除此场次","Hold to Delete Session","長押しでこの記録を削除")}locale={o}onConfirm={async()=>{if(!d.busy){d.busy=!0,m(!0),c("");try{await r.deleteSession(M.id),await g()}catch(I){c(String(I))}finally{d.busy=!1,m(!1)}}}}palette={i}/>
                </Gt>
              </Ai>})}
        </Gt>
      </Bt>
      </Gt>
      <Ba controller={T}/>
    </Rr>}}
    </Ls>}import{Button as Ke,Circle as _f,DragGesture as $f,HStack as Ye,Image as An,LazyVGrid as Am,Menu as Sm,RoundedRectangle as Md,Spacer as Ut,Text as Y,TextField as $n,VStack as Ee,ZStack as Lt,useEffect as bm,useState as Qe}from"scripting";var vm=Array.from({length:2},()=>({size:{type:"flexible",min:100,max:"infinity"},spacing:10,alignment:"center"})),_n=160;function Hs(e,n){return`${e}-${n}`}function Ld(e,n){return`yours_plan_week_fold_${e.syncId||String(e.id)}_${n}`}function Rd(e){let n=[];try{for(let t=1;t<=e.totalWeeks;t++)Storage.get(Ld(e,t))===!0&&n.push(t)}catch{}return n}function km(e,n,t){try{Storage.set(Ld(e,n),t)}catch{}}function Tm(e){return e==null||!Number.isFinite(e)?"":Number.isInteger(e)?String(e):e.toFixed(1)}function Hd(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Os(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.08)"}function Od(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.28)":"rgba(0, 0, 0, 0.56)"}function Et({radius:e,color:n,lineWidth:t=1}){return<Md cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:n,strokeStyle:{lineWidth:t}}}allowsHitTesting={!1}/>}function Em({routine:e,subtitle:n,palette:t,locale:r,onOpen:o,onEdit:i,onToggleArchive:a,onRequestDelete:l}){let[g,s]=Qe(0),[c,d]=Qe(!1),[f,m]=Qe(0);function A(){s(0),d(!1),m(0)}return<Lt alignment="trailing"frame={{maxWidth:"infinity",minHeight:110}}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}>
      {}
      <Ye spacing={0}frame={{width:_n,minHeight:110}}>
        <Ke action={()=>{A(),i()}}buttonStyle="plain"frame={{width:_n/2,maxHeight:"infinity"}}>
          <Ee spacing={4}frame={{width:_n/2,minHeight:110}}background={t.accent}>
            <An systemName="pencil"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"/>
            <Y font={12}fontWeight="bold"foregroundStyle="#FFFFFF">
              {u(r,"commonEdit")}
            </Y>
          </Ee>
        </Ke>
        <Ke action={()=>{A(),l()}}buttonStyle="plain"frame={{width:_n/2,maxHeight:"infinity"}}>
          <Ee spacing={4}frame={{width:_n/2,minHeight:110}}background={t.danger}>
            <An systemName="trash"font={18}fontWeight="semibold"foregroundStyle="#FFFFFF"/>
            <Y font={12}fontWeight="bold"foregroundStyle="#FFFFFF">
              {u(r,"commonDelete")}
            </Y>
          </Ee>
        </Ke>
      </Ye>

      {}
      <Ye alignment="center"spacing={12}padding={16}frame={{maxWidth:"infinity",minHeight:110,alignment:"leading"}}background={Ce(t)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={t.border}/>}offset={{x:g,y:0}}animation={c||g===0?{animation:Animation.smooth({duration:.18}),value:g}:void 0}onTapGesture={()=>{c?A():o()}}gesture={$f({minDistance:12}).onChanged(p=>{let y=p.translation.width,k=p.translation.height;if(Math.abs(y)<Math.abs(k)&&!c)return;let T=Math.max(-_n,Math.min(0,f+y));s(T)}).onEnded(p=>{let k=Math.max(-_n,Math.min(0,f+p.translation.width))<-_n*.45;d(k),s(k?-_n:0),m(k?-_n:0)})}>
        <Ee alignment="leading"spacing={4}frame={{maxWidth:"infinity",alignment:"leading"}}>
          <Y font={18}fontWeight="heavy"lineLimit={2}foregroundStyle={t.fg}>
            {e.name}
          </Y>
          <Y font={13}lineLimit={2}foregroundStyle={t.muted}>
            {n}
          </Y>
        </Ee>

        <Sm label={<Lt frame={{width:32,height:32}}>
              <An systemName="ellipsis"font={17}foregroundStyle={t.muted}/>
            </Lt>}>
          <Ke title={u(r,"commonEdit")}action={()=>{A(),i()}}/>
          <Ke title={e.archived?u(r,"planRestoreActive"):u(r,"planArchive")}action={()=>{A(),a()}}/>
          <Ke title={u(r,"commonDelete")}role="destructive"action={()=>{A(),l()}}/>
        </Sm>
      </Ye>
    </Lt>}function Wd({routines:e,repo:n,exercises:t,locale:r,palette:o,onStartDay:i,onChanged:a}){let[l,g]=Qe("active"),[s,c]=Qe(null),[d,f]=Qe(null),[m,A]=Qe(null),[p,y]=Qe(null),k=e.filter(S=>l==="archived"?S.archived:!S.archived);async function T(S){try{if(!S){f({name:u(r,"planNewName"),totalWeeks:4,daysPerWeek:4,archived:!1,completedWeeks:[],days:{}});return}let v=await n.listDaysForRoutine(S.id),B={};for(let C of v)B[Hs(C.week,C.day)]={week:C.week,day:C.day,name:C.name,actions:C.actions.map(E=>({...E}))};f({id:S.id,syncId:S.syncId,name:S.name,totalWeeks:S.totalWeeks,daysPerWeek:S.daysPerWeek,archived:S.archived,completedWeeks:[...S.completedWeeks],days:B})}catch(v){y(u(r,"planLocalSaveFailed",{error:v instanceof Error?v.message:String(v)}))}}if(d)return<Pm initial={d}saveError={p}exercises={t}locale={r}palette={o}onCancel={()=>f(null)}onSave={async S=>{y(null);try{let v=Object.values(S.days).map(B=>({week:B.week,day:B.day,name:B.name,actions:B.actions}));await n.saveRoutine({id:S.id,syncId:S.syncId,name:S.name.trim()||u(r,"planNewName"),totalWeeks:S.totalWeeks,daysPerWeek:S.daysPerWeek,archived:S.archived,completedWeeks:S.completedWeeks,days:v}),f(null),y(null),await a()}catch(v){y(u(r,"planLocalSaveFailed",{error:v instanceof Error?v.message:String(v)}))}}}/>;if(s){let S=e.find(v=>v.id===s.id)??s;return<Cm routine={S}repo={n}exercises={t}locale={r}palette={o}onBack={()=>c(null)}onStartDay={i}onChanged={a}/>}return<Lt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      <Bt palette={o}>
        <Ee alignment="leading"spacing={0}padding={{horizontal:G.pageInset,top:12,bottom:28}}>
          {}
          <Ye padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
            <Y font={28}fontWeight="heavy"foregroundStyle={o.fg}>
              {u(r,"planTitle")}
            </Y>
            <Ut/>
            <Ke action={()=>{HapticFeedback.selection(),T()}}buttonStyle="plain">
              <Y font={15}fontWeight="bold"foregroundStyle={o.accent}>
                {u(r,"planCreate")}
              </Y>
            </Ke>
          </Ye>

          {}
          <Ee padding={{bottom:16}}frame={{maxWidth:"infinity"}}>
            <Yr options={[{value:"active",label:u(r,"planActive")},{value:"archived",label:u(r,"planArchived")}]}selected={l}onSelect={S=>g(S)}/>
          </Ee>

          {p?<Ee padding={{bottom:14}}frame={{maxWidth:"infinity"}}>
              <Ee alignment="leading"padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.dangerSoft}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <Y font={13}foregroundStyle={o.danger}>
                  {p}
                </Y>
              </Ee>
            </Ee>:null}

          {k.length===0?<Ee spacing={10}padding={18}frame={{maxWidth:"infinity"}}background={o.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
              <Lt frame={{width:42,height:42}}background={Os(o)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <An systemName="calendar"font={19}foregroundStyle={o.muted}/>
              </Lt>
              <Y font={14}foregroundStyle={o.muted}>
                {l==="archived"?u(r,"planNoArchived"):u(r,"planNoActive")}
              </Y>
              {l==="active"?<Ke action={()=>{T()}}buttonStyle="plain"padding={{top:4}}>
                  <Y font={15}fontWeight="bold"foregroundStyle={o.accent}>
                    {u(r,"planCreate")}
                  </Y>
                </Ke>:null}
            </Ee>:<Ee spacing={12}frame={{maxWidth:"infinity"}}>
              {k.map(S=>{let v=u(r,"planSummary",{weeks:S.totalWeeks,days:S.daysPerWeek}),B=S.scheduledDays>0?u(r,"planScheduledDays",{summary:v,count:S.scheduledDays}):v;return<Em key={S.id}routine={S}subtitle={B}palette={o}locale={r}onOpen={()=>c(S)}onEdit={()=>{T(S)}}onToggleArchive={async()=>{try{await n.setRoutineArchived(S.id,!S.archived),await a()}catch(C){y(u(r,"planLocalSaveFailed",{error:C instanceof Error?C.message:String(C)}))}}}onRequestDelete={()=>A(S)}/>})}
            </Ee>}
        </Ee>
      </Bt>

      {}
      {m?<Lt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Od(o)}onTapGesture={()=>A(null)}>
          <Ee alignment="leading"spacing={14}padding={22}frame={{maxWidth:340,alignment:"leading"}}background={o.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}shadow={{color:"rgba(0,0,0,0.22)",radius:24,y:12}}onTapGesture={()=>{}}>
            <Y font={19}fontWeight="heavy"foregroundStyle={o.fg}>
              {u(r,"planDeleteTitle")}
            </Y>
            <Y font={14}foregroundStyle={o.muted}>
              {u(r,"planDeleteMessage",{name:m.name})}
            </Y>
            <Ye spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
              <Ut/>
              <Ke action={()=>A(null)}buttonStyle="plain">
                <Y font={15}fontWeight="semibold"foregroundStyle={o.muted}padding={{horizontal:12,vertical:8}}>
                  {u(r,"commonCancel")}
                </Y>
              </Ke>
              <Ke action={async()=>{let S=m;A(null);try{await n.deleteRoutine(S.id),await a()}catch(v){y(u(r,"planLocalSaveFailed",{error:v instanceof Error?v.message:String(v)}))}}}buttonStyle="plain">
                <Y font={15}fontWeight="bold"foregroundStyle={o.danger}padding={{horizontal:12,vertical:8}}>
                  {u(r,"commonDelete")}
                </Y>
              </Ke>
            </Ye>
          </Ee>
        </Lt>:null}
    </Lt>}function Cm({routine:e,repo:n,exercises:t,locale:r,palette:o,onBack:i,onStartDay:a,onChanged:l}){let[g,s]=Qe([]),[c,d]=Qe(()=>Rd(e)),[f,m]=Qe(null),[A,p]=Qe(null),[y,k]=Qe(null);async function T(){let E=await n.listDaysForRoutine(e.id);s(E)}bm(()=>{d(Rd(e)),T()},[e.id]);function S(E){HapticFeedback.selection(),d(x=>{let b=!x.includes(E);return km(e,E,b),b?[...x,E]:x.filter(h=>h!==E)})}if(f)return<Fd week={f.week}day={f.day}initialName={f.existing?.name||`D${f.day}`}saveError={y}initialActions={f.existing?.actions??[]}exercises={t}locale={r}palette={o}onCancel={()=>m(null)}onSave={async(E,x)=>{k(null);try{await n.saveTrainingDay(e.id,f.week,f.day,E,x),m(null),k(null),await T(),await l()}catch(b){k(u(r,"planLocalSaveFailed",{error:b instanceof Error?b.message:String(b)}))}}}/>;let v=g.filter(E=>E.actions.length>0).length,B=u(r,"planSummary",{weeks:e.totalWeeks,days:e.daysPerWeek}),C=Array.from({length:e.totalWeeks},(E,x)=>x+1);return<Lt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      <Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
        {}
        <Ye padding={{horizontal:G.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={o.bg}>
          <Ke action={i}buttonStyle="plain">
            <Lt frame={{width:28,height:28,alignment:"leading"}}>
              <An systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={o.fg}/>
            </Lt>
          </Ke>
          <Ut/>
          <Y font={17}fontWeight="bold"foregroundStyle={o.fg}>
            {u(r,"planDaySelection")}
          </Y>
          <Ut/>
          <Lt frame={{width:28,height:28}}/>
        </Ye>

        <Bt palette={o}>
          <Ee alignment="leading"spacing={0}padding={{horizontal:G.pageInset,top:12,bottom:28}}>
            {}
            <Ee alignment="leading"spacing={6}padding={18}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
              <Y font={24}fontWeight="heavy"foregroundStyle={o.fg}>
                {e.name}
              </Y>
              <Y font={14}foregroundStyle={o.muted}>
                {u(r,"planScheduledDays",{summary:B,count:v})}
              </Y>
            </Ee>

            {y?<Ee alignment="leading"padding={{horizontal:14,vertical:10}}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.dangerSoft}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <Y font={13}foregroundStyle={o.danger}>
                  {y}
                </Y>
              </Ee>:null}

            {}
            <Ee spacing={12}padding={{top:14}}frame={{maxWidth:"infinity"}}>
              {C.map(E=>{let x=e.completedWeeks.includes(E),b=c.includes(E);return<Ee key={E}alignment="leading"spacing={0}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
                    {}
                    <Ye spacing={0}frame={{maxWidth:"infinity"}}>
                      <Ke buttonStyle="plain"action={()=>S(E)}>
                        <Ye frame={{maxWidth:"infinity",minHeight:44}}contentShape="rect">
                          <Y font={17}fontWeight="heavy"foregroundStyle={o.fg}>
                            {u(r,"planWeek",{week:E})}
                          </Y>
                          <Ut/>
                        </Ye>
                      </Ke>
                      <Ke action={async()=>{HapticFeedback.selection();try{await n.toggleRoutineWeekCompleted(e.id,E),await l()}catch(h){k(u(r,"planLocalSaveFailed",{error:h instanceof Error?h.message:String(h)}))}}}buttonStyle="plain">
                        <Lt frame={{width:44,height:44}}contentShape="rect">
                          <An systemName={x?"checkmark.circle.fill":"circle"}font={21}foregroundStyle={x?o.success:o.muted}/>
                        </Lt>
                      </Ke>
                      <Ke buttonStyle="plain"action={()=>S(E)}>
                        <An systemName={b?"chevron.down":"chevron.up"}font={14}fontWeight="semibold"foregroundStyle={o.muted}frame={{width:36,height:44}}contentShape="rect"/>
                      </Ke>
                    </Ye>

                    {}
                    {b?null:<Ee spacing={8}padding={{top:10}}frame={{maxWidth:"infinity"}}>
                        {Array.from({length:e.daysPerWeek},(h,w)=>w+1).map(h=>{let w=g.find(W=>W.week===E&&W.day===h),D=!!(w&&w.actions.length>0),R=w?.name||`D${h}`,M=D?w.actions.slice(0,3).map(W=>Ln(W.exerciseName,r)).join(" · "):u(r,"planNoActions");return<Ye key={`${E}-${h}`}alignment="center"spacing={12}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.panel}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={o.border}/>}>
                                <Ye alignment="center"spacing={12}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>m({week:E,day:h,existing:w})}>
                                  {}
                                  <Lt frame={{width:44,height:44}}background={D?Hd(o):Os(o)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                                    <Y font={14}fontWeight="heavy"foregroundStyle={D?o.accent:o.muted}>
                                      {`D${h}`}
                                    </Y>
                                  </Lt>

                                  <Ee alignment="leading"spacing={3}frame={{maxWidth:"infinity",alignment:"leading"}}>
                                    <Y font={16}fontWeight="heavy"lineLimit={1}foregroundStyle={o.fg}>
                                      {R}
                                    </Y>
                                    <Y font={13}lineLimit={1}foregroundStyle={o.muted}>
                                      {M}
                                    </Y>
                                  </Ee>
                                </Ye>

                                {D?<Ke action={async()=>{if(HapticFeedback.lightImpact(),e.archived){p(w);return}await a(e.id,w.id)}}buttonStyle="plain">
                                    <Lt frame={{width:44,height:44}}>
                                      <_f fill={o.accent}frame={{width:32,height:32}}/>
                                      <An systemName="play.fill"font={13}foregroundStyle="#FFFFFF"offset={{x:1,y:0}}/>
                                    </Lt>
                                  </Ke>:<Ke action={()=>m({week:E,day:h,existing:w})}buttonStyle="plain">
                                    <Lt frame={{width:44,height:44}}>
                                      <An systemName="plus.circle"font={24}foregroundStyle={o.muted}/>
                                    </Lt>
                                  </Ke>}
                              </Ye>})}
                      </Ee>}
                  </Ee>})}
            </Ee>
          </Ee>
        </Bt>
      </Ee>

      {}
      {A?<Lt frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Od(o)}onTapGesture={()=>p(null)}>
          <Ee alignment="leading"spacing={14}padding={22}frame={{maxWidth:340,alignment:"leading"}}background={o.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}shadow={{color:"rgba(0,0,0,0.22)",radius:24,y:12}}onTapGesture={()=>{}}>
            <Y font={19}fontWeight="heavy"foregroundStyle={o.fg}>
              {u(r,"planRestoreArchivedTitle")}
            </Y>
            <Y font={14}foregroundStyle={o.muted}>
              {u(r,"planRestoreArchivedMessage")}
            </Y>
            <Ye spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
              <Ut/>
              <Ke action={()=>p(null)}buttonStyle="plain">
                <Y font={15}fontWeight="semibold"foregroundStyle={o.muted}padding={{horizontal:12,vertical:8}}>
                  {u(r,"commonCancel")}
                </Y>
              </Ke>
              <Ke action={async()=>{let E=A;p(null),await n.setRoutineArchived(e.id,!1),await l(),await a(e.id,E.id)}}buttonStyle="plain">
                <Y font={15}fontWeight="bold"foregroundStyle={o.accent}padding={{horizontal:12,vertical:8}}>
                  {u(r,"planRestoreActive")}
                </Y>
              </Ke>
            </Ye>
          </Ee>
        </Lt>:null}
    </Lt>}function Pm({saveError:e,initial:n,exercises:t,locale:r,palette:o,onCancel:i,onSave:a}){let[l,g]=Qe(n.name),[s,c]=Qe(String(n.totalWeeks)),[d,f]=Qe(String(n.daysPerWeek)),[m,A]=Qe(n.totalWeeks),[p,y]=Qe(n.daysPerWeek),[k,T]=Qe(n.days),[S,v]=Qe(()=>Array.from({length:n.totalWeeks},(b,h)=>h+1)),[B,C]=Qe(null),[E,x]=Qe(!1);if(B){let b=Hs(B.week,B.day),h=k[b];return<Fd week={B.week}day={B.day}initialName={h?.name||`D${B.day}`}initialActions={h?.actions??[]}exercises={t}locale={r}palette={o}onCancel={()=>C(null)}onSave={async(w,D)=>{T(R=>({...R,[b]:{week:B.week,day:B.day,name:w,actions:D}})),C(null)}}/>}return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={o.bg}>
      {}
      <Ye padding={{horizontal:G.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={o.bg}>
        <Ke action={i}buttonStyle="plain">
          <Lt frame={{width:32,height:32,alignment:"leading"}}>
            <An systemName="xmark"font={17}fontWeight="semibold"foregroundStyle={o.fg}/>
          </Lt>
        </Ke>
        <Ut/>
        <Y font={17}fontWeight="bold"foregroundStyle={o.fg}>
          {u(r,"planEditTitle")}
        </Y>
        <Ut/>
        <Ke disabled={E}action={async()=>{if(!E){x(!0);try{await a({...n,name:l,totalWeeks:m,daysPerWeek:p,days:k})}finally{x(!1)}}}}buttonStyle="plain">
          <Y font={15}fontWeight="bold"foregroundStyle={E?o.muted:o.accent}>
            {u(r,"commonSave")}
          </Y>
        </Ke>
      </Ye>
      {e?<Y font={13}foregroundStyle={o.danger}>{e}</Y>:null}

      <Bt palette={o}>
        <Ee alignment="leading"spacing={14}padding={{horizontal:G.pageInset,top:8,bottom:28}}>
          {}
          <Ee alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
            <Y font={12}fontWeight="bold"foregroundStyle={o.muted}>
              {u(r,"planName")}
            </Y>
            <$n title={u(r,"planName")}prompt={u(r,"planNewName")}value={l}onChanged={g}font={15}foregroundStyle={o.fg}padding={{horizontal:14,vertical:12}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}/>
          </Ee>

          {}
          <Ye spacing={12}frame={{maxWidth:"infinity"}}>
            <Ee alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
              <Y font={12}fontWeight="bold"foregroundStyle={o.muted}>
                {u(r,"planCycle")}
              </Y>
              <Ye spacing={6}padding={{horizontal:14,vertical:11}}frame={{maxWidth:"infinity"}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <$n title={u(r,"planCycle")}prompt="4"value={s}onChanged={b=>{c(b);let h=parseInt(b,10);Number.isFinite(h)&&h>=1&&h<=12&&(A(h),v(w=>{let D=new Set(w);for(let R=1;R<=h;R++)R>m&&D.add(R);return[...D]}))}}keyboardType="numberPad"font={15}fontWeight="bold"monospacedDigit={!0}frame={{width:42}}/>
                <Y font={13}foregroundStyle={o.muted}lineLimit={1}>
                  {u(r,"planWeeksSuffix")}
                </Y>
                <Ut/>
              </Ye>
            </Ee>

            <Ee alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
              <Y font={12}fontWeight="bold"foregroundStyle={o.muted}>
                {u(r,"planDaysPerWeek")}
              </Y>
              <Ye spacing={6}padding={{horizontal:14,vertical:11}}frame={{maxWidth:"infinity"}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={o.border}/>}>
                <$n title={u(r,"planDaysPerWeek")}prompt="4"value={d}onChanged={b=>{f(b);let h=parseInt(b,10);Number.isFinite(h)&&h>=1&&h<=7&&y(h)}}keyboardType="numberPad"font={15}fontWeight="bold"monospacedDigit={!0}frame={{width:42}}/>
                <Y font={13}foregroundStyle={o.muted}lineLimit={1}>
                  {u(r,"planDaysSuffix")}
                </Y>
                <Ut/>
              </Ye>
            </Ee>
          </Ye>

          {}
          <Y font={12}fontWeight="heavy"foregroundStyle={o.muted}padding={{top:6}}>
            {u(r,"planArrangement")}
          </Y>

          {}
          {Array.from({length:m},(b,h)=>h+1).map(b=>{let h=S.includes(b);return<Ee key={b}alignment="leading"spacing={0}frame={{maxWidth:"infinity",alignment:"leading"}}background={o.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={o.border}/>}>
                <Ye spacing={8}padding={14}frame={{maxWidth:"infinity"}}onTapGesture={()=>v(w=>w.includes(b)?w.filter(D=>D!==b):[...w,b])}>
                  <Y font={16}fontWeight="heavy"foregroundStyle={o.fg}>
                    {u(r,"planWeek",{week:b})}
                  </Y>
                  <Ut/>
                  <Y font={12}fontWeight="bold"foregroundStyle={o.muted}>
                    {`D1–D${p}`}
                  </Y>
                  <An systemName={h?"chevron.up":"chevron.down"}font={14}fontWeight="semibold"foregroundStyle={o.muted}/>
                </Ye>

                {h?<Ee spacing={0}frame={{maxWidth:"infinity"}}>
                    <Md cornerRadius={0}fill={o.border}frame={{maxWidth:"infinity",height:1}}/>
                    <Am columns={vm}spacing={10}padding={12}frame={{maxWidth:"infinity"}}>
                      {Array.from({length:p},(w,D)=>D+1).map(w=>{let D=k[Hs(b,w)],R=D&&D.actions.length>0?D.actions.slice(0,2).map(M=>Ln(M.exerciseName,r)).join("、"):"—";return<Ee key={`${b}-${w}`}alignment="leading"spacing={3}padding={12}frame={{maxWidth:"infinity",minHeight:82,alignment:"topLeading"}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={o.border}/>}onTapGesture={()=>C({week:b,day:w})}>
                            <Y font={12}fontWeight="heavy"foregroundStyle={o.accent}>
                              {`D${w}`}
                            </Y>
                            <Y font={14}fontWeight="bold"lineLimit={2}foregroundStyle={o.fg}>
                              {D?.name||`D${w}`}
                            </Y>
                            <Y font={12}lineLimit={2}foregroundStyle={o.muted}>
                              {R}
                            </Y>
                          </Ee>})}
                    </Am>
                  </Ee>:null}
              </Ee>})}
        </Ee>
      </Bt>
    </Ee>}function Fd({saveError:e,week:n,day:t,initialName:r,initialActions:o,exercises:i,locale:a,palette:l,onCancel:g,onSave:s}){let[c,d]=Qe(r),[f,m]=Qe(o.map(S=>({...S}))),[A,p]=Qe(!1),[y,k]=Qe(!1);if(A)return<Sa title={u(a,"planAddExercise")}exercises={i}locale={a}palette={l}selectedBlocks={cs(f,i)}selectedCount={f.length}onCancel={()=>p(!1)}onToggle={S=>{let v=S.chineseName||S.englishName;m(B=>{let C=cs(B,i).get(S.id);return C!=null?B.filter((E,x)=>x!==C):[...B,{exerciseName:v,exerciseId:S.id,exerciseSyncId:S.syncId,targetSets:3,targetReps:10,targetWeight:null,targetDurationSeconds:null,restSeconds:90,recordMode:"standard",note:""}]})}}/>;function T(S,v){m(B=>B.map((C,E)=>E===S?{...C,...v}:C))}return<Ee spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={l.bg}>
      {}
      <Ye padding={{horizontal:G.pageInset,vertical:12}}frame={{maxWidth:"infinity"}}background={l.bg}>
        <Ke action={g}buttonStyle="plain">
          <Lt frame={{width:32,height:32,alignment:"leading"}}>
            <An systemName="xmark"font={17}fontWeight="semibold"foregroundStyle={l.fg}/>
          </Lt>
        </Ke>
        <Ut/>
        <Y font={17}fontWeight="bold"foregroundStyle={l.fg}>
          {u(a,"planDayTitle",{week:n,day:t})}
        </Y>
        <Ut/>
        <Ke disabled={y}action={async()=>{if(!y){k(!0);try{await s(c.trim()||`D${t}`,f)}finally{k(!1)}}}}buttonStyle="plain">
          <Y font={15}fontWeight="bold"foregroundStyle={y?l.muted:l.accent}>
            {u(a,"commonSave")}
          </Y>
        </Ke>
      </Ye>
      {e?<Y font={13}foregroundStyle={l.danger}>{e}</Y>:null}

      <Bt palette={l}>
        <Ee alignment="leading"spacing={14}padding={{horizontal:G.pageInset,top:8,bottom:28}}>
          {}
          <Ee alignment="leading"spacing={6}frame={{maxWidth:"infinity",alignment:"leading"}}>
            <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
              {u(a,"planDayName")}
            </Y>
            <$n title={u(a,"planDayName")}prompt={`D${t}`}value={c}onChanged={d}font={15}foregroundStyle={l.fg}padding={{horizontal:14,vertical:12}}background={Ce(l)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Et radius={16}color={l.border}/>}/>
          </Ee>

          {}
          <Ke action={()=>p(!0)}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
            <Ye spacing={6}frame={{maxWidth:"infinity",height:48}}background={l.controlOverlay}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Et radius={18}color={l.controlOverlayBorder}/>}>
              <Ut/>
              <An systemName="plus"font={16}fontWeight="bold"foregroundStyle={l.accent}/>
              <Y font={15}fontWeight="bold"foregroundStyle={l.accent}>
                {u(a,"planAddExercise")}
              </Y>
              <Ut/>
            </Ye>
          </Ke>

          {}
          <Y font={12}fontWeight="heavy"foregroundStyle={l.muted}>
            {u(a,"planActionList",{count:f.length})}
          </Y>

          {f.length===0?<Ee spacing={10}padding={18}frame={{maxWidth:"infinity"}}background={l.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={l.border}/>}>
              <Lt frame={{width:42,height:42}}background={Os(l)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}>
                <An systemName="calendar"font={19}foregroundStyle={l.muted}/>
              </Lt>
              <Y font={14}foregroundStyle={l.muted}>
                {u(a,"planNoExerciseHint")}
              </Y>
            </Ee>:<Ee spacing={9}frame={{maxWidth:"infinity"}}>
              {f.map((S,v)=>{let B=$e(S.recordMode),C=B==="free";return<Ee key={`${v}-${S.exerciseName}`}alignment="leading"spacing={10}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(l)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Et radius={24}color={l.border}/>}>
                    {}
                    <Ye spacing={12}frame={{maxWidth:"infinity"}}>
                      <Lt frame={{width:34,height:34}}background={Hd(l)}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}>
                        <Y font={14}fontWeight="heavy"foregroundStyle={l.accent}monospacedDigit={!0}>
                          {String(v+1)}
                        </Y>
                      </Lt>
                      <Y font={15}fontWeight="bold"lineLimit={2}foregroundStyle={l.fg}frame={{maxWidth:"infinity",alignment:"leading"}}>
                        {Ln(S.exerciseName,a)}
                      </Y>
                      <Ke action={()=>m(E=>E.filter((x,b)=>b!==v))}buttonStyle="plain">
                        <Y font={14}fontWeight="bold"foregroundStyle={l.danger}>
                          {u(a,"planRemove")}
                        </Y>
                      </Ke>
                    </Ye>

                    {}
                    <Ee frame={{maxWidth:320}}>
                      <Yr options={[{value:"standard",label:u(a,"planRecordModeStandard")},{value:"free",label:u(a,"planRecordModeFree")}]}selected={B}onSelect={E=>{T(v,{recordMode:E,targetSets:Zt(E,void 0),targetDurationSeconds:E==="free"?S.targetDurationSeconds??0:null})}}/>
                    </Ee>

                    {}
                    <Ye spacing={8}padding={{horizontal:10,vertical:8}}frame={{maxWidth:"infinity",alignment:"leading"}}background={l.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Et radius={14}color={l.border}/>}>
                      <Ye spacing={2}>
                        <$n title={u(a,"planSetSuffix")}prompt="3"value={String(S.targetSets)}onChanged={E=>{let x=parseInt(E.trim(),10);Number.isFinite(x)&&T(v,{targetSets:Math.max(1,Math.min(10,x))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:28}}/>
                        <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {u(a,"planSetSuffix")}
                        </Y>
                      </Ye>

                      {C?null:<Ye spacing={6}>
                          <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                            ×
                          </Y>
                          <Ye spacing={2}>
                            <$n title={u(a,"planRepSuffix")}prompt="10"value={S.targetReps!=null?String(S.targetReps):""}onChanged={E=>{let x=parseInt(E.trim(),10);T(v,{targetReps:Number.isFinite(x)?Math.max(1,Math.min(50,x)):null})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:32}}/>
                            <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                              {u(a,"planRepSuffix")}
                            </Y>
                          </Ye>
                        </Ye>}

                      <Ye spacing={2}>
                        <$n title={u(a,"planWeight")}prompt={u(a,"planWeight")}value={Tm(S.targetWeight)}onChanged={E=>{let x=E.trim();if(!x){T(v,{targetWeight:null});return}let b=parseFloat(x);Number.isFinite(b)&&T(v,{targetWeight:Math.max(0,Math.min(9999,b))})}}keyboardType="decimalPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:42}}/>
                        <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {u(a,"workoutUnitKg")}
                        </Y>
                      </Ye>

                      {C?<Ye spacing={2}>
                          <$n title={u(a,"planDuration")}prompt="0"value={S.targetDurationSeconds!=null?String(S.targetDurationSeconds):""}onChanged={E=>{let x=E.trim();if(!x){T(v,{targetDurationSeconds:null});return}let b=parseInt(x,10);Number.isFinite(b)&&T(v,{targetDurationSeconds:Math.max(0,Math.min(86400,b))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:44}}/>
                          <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                            {u(a,"workoutUnitSeconds")}
                          </Y>
                        </Ye>:null}

                      <Ye spacing={2}>
                        <$n title={u(a,"planRest")}prompt={u(a,"planRest")}value={S.restSeconds!=null?String(S.restSeconds):""}onChanged={E=>{let x=E.trim();if(!x){T(v,{restSeconds:null});return}let b=parseInt(x,10);Number.isFinite(b)&&T(v,{restSeconds:Math.max(0,Math.min(3600,b))})}}keyboardType="numberPad"font={14}fontWeight="heavy"monospacedDigit={!0}multilineTextAlignment="center"frame={{width:38}}/>
                        <Y font={12}fontWeight="bold"foregroundStyle={l.muted}>
                          {u(a,"workoutUnitSeconds")}
                        </Y>
                      </Ye>

                      <Ut/>
                    </Ye>

                    {}
                    <$n title={u(a,"workoutNote")}prompt={u(a,"planNoteHint")}value={S.note??""}onChanged={E=>T(v,{note:E})}font={14}foregroundStyle={l.fg}padding={{horizontal:12,vertical:10}}background={l.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Et radius={14}color={l.border}/>}/>
                  </Ee>})}
            </Ee>}
        </Ee>
      </Bt>
    </Ee>}import{Button as Cn,FlowLayout as Hm,HStack as At,Image as Vt,ProgressView as Om,Rectangle as Lr,RoundedRectangle as Ys,Spacer as Nt,Text as Te,TextField as Wm,VStack as Be,ZStack as Ri,useEffect as js,useRef as Mi,useState as et}from"scripting";var H={themeMode:"yours.themeMode",locale:"yours.locale",reduceMotion:"yours.reduceMotion",volumeRange:"profile.volumeRange",homeShowCalendar:"home.showCalendar",homeCalendarExpanded:"home.calendarExpanded",lastBackupAt:"backup.lastBackupAt",lastBackupDateKey:"backup.lastBackupDateKey",lastICloudExportedAt:"backup.lastICloudExportedAt",dailyBackupEnabled:"backup.dailyEnabled",vaultBookmarkId:"vault.bookmarkId",vaultDisplayName:"vault.displayName",lastVaultExportedAt:"vault.lastExportedAt",skillsLinkCopied:"skills.linkCopied",deviceId:"sync.deviceId",serverUrl:"sync.serverUrl",serverEnabled:"sync.enabled",serverLastCursor:"sync.lastCursor",serverLastSyncAt:"sync.lastSyncAt",serverLastBackupAt:"sync.lastBackupAt",keychainToken:"yours.serverSync.token"};function Ws(e){let n=e.toLowerCase();return n.includes("token")||n.includes("secret")||n.includes("password")||n.includes("authorization")||n.includes("keychain")||n.includes("bearer")?!1:e.startsWith("yours.")||e.startsWith("profile.")||e.startsWith("home.")||e.startsWith("backup.")}function Gr(e){let n=e.get(H.deviceId);if(n&&n.trim())return n.trim();let t=`scripting-${_t()}`;return e.set(H.deviceId,t),t}function zd(e){let n={},t=e.keys?.()??[];for(let r of t)if(Ws(r)){let o=e.get(r);o!==void 0&&(n[r]=o)}return{schemaVersion:1,themeMode:e.get(H.themeMode)??"system",locale:e.get(H.locale)??"system",reduceMotionOverride:!!(e.get(H.reduceMotion)??!1),volumeRange:e.get(H.volumeRange)??"week",homeCalendar:{showCalendar:e.get(H.homeShowCalendar)??!0,expanded:e.get(H.homeCalendarExpanded)??!1},lastBackupAt:e.get(H.lastBackupAt)??null,lastBackupDateKey:e.get(H.lastBackupDateKey)??null,vaultBookmarkId:e.get(H.vaultBookmarkId)??null,deviceId:Gr(e),extra:n}}function Qd(e,n,t=2){return{schemaVersion:2,protocolVersion:t,exportedAt:n,deviceId:Gr(e),serverUrl:e.get(H.serverUrl)??"",enabled:!!(e.get(H.serverEnabled)??!1),lastCursor:Number(e.get(H.serverLastCursor)??0),lastSyncAt:e.get(H.serverLastSyncAt)??null}}function Ud(e,n,t){return e.get(H.dailyBackupEnabled)??!0?e.get(H.lastBackupDateKey)!==n?!0:t:!1}import{HStack as Dm,Text as Xd,VStack as Yd,useEffect as Bm,useRef as Im,useState as Nm}from"scripting";function Rm(e){if(!Number.isFinite(e))return"0";let n=Math.round(e),t=Math.abs(n).toString(),r=n<0?"-":"";for(let o=0;o<t.length;o++)o>0&&(t.length-o)%3===0&&(r+=","),r+=t[o];return r}function Mm({digit:e,place:n,digitWidth:t,lineHeight:r,fontSize:o,letterSpacing:i,color:a,reduceMotion:l}){let[g,s]=Nm(()=>l?e:0),c=Im(null);return Bm(()=>{if(c.current&&(clearTimeout(c.current),c.current=null),l){s(e);return}let d=n*30;if(d===0){s(e);return}return c.current=setTimeout(()=>{s(e)},d),()=>{c.current&&(clearTimeout(c.current),c.current=null)}},[e,n,l]),<Yd alignment="center"spacing={0}frame={{width:t,height:r,alignment:"top"}}clipped={!0}>
      <Yd alignment="center"spacing={0}offset={{x:0,y:-g*r}}animation={l?void 0:{animation:Animation.spring({duration:.72,bounce:.22}),value:g}}>
        {[0,1,2,3,4,5,6,7,8,9].map(d=><Xd key={d}font={o}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}kerning={i}foregroundStyle={a}lineLimit={1}frame={{width:t,height:r}}>
            {String(d)}
          </Xd>)}
      </Yd>
    </Yd>}function Ra({value:e,fontSize:n,lineHeight:t,letterSpacing:r=0,color:o,reduceMotion:i=!1}){let a=Rm(e),l=Array.from(a),g=t??Math.ceil(n*1.05),s=Math.ceil(n*.56);return<Dm spacing={0}alignment="center"accessibilityLabel={a}>
      {l.map((c,d)=>{let f=l.length-1-d;return c>="0"&&c<="9"?<Mm key={`d${f}`}digit={Number(c)}place={f}digitWidth={s}lineHeight={g}fontSize={n}letterSpacing={r}color={o}reduceMotion={i}/>:<Xd key={`s${f}`}font={n}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}kerning={r}foregroundStyle={o}lineLimit={1}frame={{height:g}}>
            {c}
          </Xd>})}
    </Dm>}var Ma="1.0.2",Fs="https://yours-app.uk",jd="https://yours-app.uk/privacy-policy.html",zs="https://github.com/Maqiaogongmin/yours-app",Jd="https://github.com/Maqiaogongmin/YoursVault/tree/main/skills",Lm=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];function Sn(e){return String(e).padStart(2,"0")}function La(e){if(e==null||e==="")return null;let n=new Date(e);return Number.isNaN(n.getTime())?null:n}function Gd(e,n,t){if(!e||n<=0)return null;let r=e.trim().split("-");if(r.length!==3)return null;let o=Number(r[0]),i=Number(r[1]),a=Number(r[2]);return!Number.isFinite(o)||!Number.isFinite(i)||!Number.isFinite(a)||i<1||i>12||a<1||a>31?null:t==="zh"||t==="ja"?u(t,"profileSinceDate",{date:`${o}.${Sn(i)}.${Sn(a)}`}):u(t,"profileSinceDate",{date:`${Lm[i-1]} ${a}, ${o}`})}function Vr(e){let n=La(e);return n?`${Sn(n.getMonth()+1)}-${Sn(n.getDate())} ${Sn(n.getHours())}:${Sn(n.getMinutes())}`:""}function Vd(e){let n=La(e);return n?`${Sn(n.getHours())}:${Sn(n.getMinutes())}`:""}function Kd(e){let n=La(e);return n?`${Sn(n.getMonth()+1)}-${Sn(n.getDate())}`:""}function qd(e,n,t){let r=La(e);if(!r)return null;let i=r.getFullYear()===n.getFullYear()&&r.getMonth()===n.getMonth()&&r.getDate()===n.getDate()?`${Sn(r.getHours())}:${Sn(r.getMinutes())}`:`${Sn(r.getMonth()+1)}-${Sn(r.getDate())}`;return u(t,"profileBackedUpAt",{time:i})}function Zd(e,n){let t=e.trim().replace(/[。.]+$/,""),r=u(n,"skillsPromptPrefix"),o=u(n,"skillsPromptMiddle"),i=u(n,"skillsPromptEnd");return t?`${r}$yours-agent${o}${t}${i}`:`${r}$yours-agent${o}`}function Qs(e){let n=e.trim().match(/^https?:\/\/([^/?#]+)/i);return n&&n[1]?n[1]:null}function Oa(e){return e.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.16)"}function Fm(e){return e.brightness==="light"?"rgba(31, 26, 23, 0.06)":"rgba(242, 240, 237, 0.06)"}function Wa(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Fa({radius:e,color:n,lineWidth:t=1}){return<Ys cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:n,strokeStyle:{lineWidth:t}}}allowsHitTesting={!1}/>}function Mr({padding:e=18,palette:n,children:t}){let r=Array.isArray(t)?t.filter(o=>o!=null&&typeof o!="boolean"):t!=null&&typeof t!="boolean"?t:void 0;return<Be alignment="leading"spacing={0}padding={e}frame={{maxWidth:"infinity",alignment:"leading"}}background={Ce(n)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Fa radius={24}color={n.border}/>}>
      {r}
    </Be>}function Ho({icon:e,title:n,trailingValue:t,trailingNumeric:r=!1,trailing:o,showChevron:i=!0,palette:a,onTap:l}){let g=<At spacing={0}padding={{horizontal:16,vertical:8}}frame={{maxWidth:"infinity",minHeight:62}}background="rgba(0, 0, 0, 0.001)">
      <Ri frame={{width:36,height:36}}background={Oa(a)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
        <Vt systemName={e}font={18}foregroundStyle={a.accent}/>
      </Ri>
      <Be frame={{width:14}}/>
      <Te font={16}fontWeight="bold"foregroundStyle={a.fg}lineLimit={1}>
        {n}
      </Te>
      <Nt/>
      {t&&t.trim().length>0?<Te font={r?15:14}fontWeight={r?"bold":"regular"}fontWidth={r?"condensed":void 0}monospacedDigit={r}foregroundStyle={a.muted}lineLimit={1}padding={{trailing:o||i?8:0}}>
          {t}
        </Te>:null}
      {o||(i?<Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={a.subtle}/>:null)}
    </At>;return l?<Cn action={l}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      {g}
    </Cn>:g}function Ni({icon:e,label:n,primary:t=!1,muted:r=!1,running:o=!1,dimmed:i=!1,expand:a=!0,palette:l,onTap:g}){let s=t?"#FFFFFF":r?l.subtle:l.accent,c=t?l.accent:l.elevated;return<Cn action={()=>{!i&&!o&&g()}}buttonStyle="plain"disabled={i||o}frame={a?{maxWidth:"infinity"}:void 0}opacity={i?.42:1}>
      <At spacing={8}padding={{horizontal:14}}frame={a?{maxWidth:"infinity",height:48}:{height:48}}background={c}clipShape={{type:"rect",cornerRadius:15,style:"continuous"}}overlay={t?void 0:<Fa radius={15}color={l.border}/>}>
        {a?<Nt/>:null}
        {o?<Om tint={s}frame={{width:17,height:17}}/>:<Vt systemName={e}font={16}fontWeight="semibold"foregroundStyle={s}/>}
        <Te font={14}fontWeight="heavy"foregroundStyle={s}lineLimit={1}>
          {n}
        </Te>
        {a?<Nt/>:null}
      </At>
    </Cn>}function Us({outcome:e,palette:n,topSpacing:t=12}){let[r,o]=et(!1),[i,a]=et(!1),l=Mi(null);if(js(()=>{if(l.current&&(clearTimeout(l.current),l.current=null),!e||!e.message.trim()){o(!1),a(!1);return}return o(!0),a(!1),e.tone!=="danger"&&(l.current=setTimeout(()=>{o(!1)},3400)),()=>{l.current&&(clearTimeout(l.current),l.current=null)}},[e?.id,e?.message,e?.tone]),!r||!e)return null;let g=e.tone==="danger"?n.danger:e.tone==="muted"?n.muted:n.success;return<Cn action={()=>a(s=>!s)}buttonStyle="plain"frame={{maxWidth:"infinity",alignment:"leading"}}>
      <Te font={13}fontWeight="bold"foregroundStyle={g}lineLimit={i?void 0:2}padding={{top:t}}>
        {e.message}
      </Te>
    </Cn>}function Xs({title:e,palette:n,onBack:t}){return<At padding={{horizontal:10,top:8,bottom:6}}frame={{maxWidth:"infinity"}}background={n.bg}>
      <Cn action={t}buttonStyle="plain">
        <Vt systemName="chevron.left"font={20}fontWeight="semibold"foregroundStyle={n.fg}frame={{width:40,height:40}}/>
      </Cn>
      <Nt/>
      <Te font={18}fontWeight="heavy"foregroundStyle={n.fg}lineLimit={1}>
        {e}
      </Te>
      <Nt/>
      <Be frame={{width:40,height:40}}/>
    </At>}function Qm({dataActions:e,locale:n,palette:t,reduceMotion:r,onOpenSheet:o,onBack:i}){let[a,l]=et(null),[g,s]=et(null),[c,d]=et(null),[f,m]=et(null),[A,p]=et(0),y=Mi(0),k=Mi([]);js(()=>()=>{for(let D of k.current)clearTimeout(D)},[]);function T(D,R="success"){return y.current+=1,{id:y.current,message:D,tone:R}}function S(D){if(!r){for(let M of k.current)clearTimeout(M);let R=[-6,6,-4,4,0];k.current=R.map((M,W)=>setTimeout(()=>p(M),W*55))}s(T(D,"muted"))}async function v(D,R,M){if(a==null){l(D);try{let W=await R();M(T(W.message,W.tone))}catch(W){M(T(W instanceof Error?W.message:String(W),"danger"))}finally{l(null)}}}let B=a!=null,C=e.iCloudStatus.available,E=C?e.lastICloudExportedAt?u(n,"dataICloudAt",{time:Vd(e.lastICloudExportedAt)}):u(n,"dataSaveToICloud"):e.iCloudStatus.state==="signedOut"?u(n,"dataICloudSignedOut"):u(n,"dataICloudUnavailable"),x=e.serverUrl.trim().length>0,b=Wa(t),h=e.lastBackupAt?Vr(e.lastBackupAt):"",w=e.lastVaultExportedAt?u(n,"dataVaultExportedAt",{time:Vr(e.lastVaultExportedAt)}):u(n,"dataVaultNotExported");return<Be spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={t.bg}>
      <Xs title={u(n,"dataManagement")}palette={t}onBack={i}/>
      <Bt palette={t}>
        <Be alignment="leading"spacing={14}padding={{leading:G.pageInset,trailing:G.pageInset,top:8,bottom:28}}>
          {}
          <Mr padding={16}palette={t}>
            <At spacing={14}frame={{maxWidth:"infinity"}}>
              <Ri frame={{width:52,height:52}}background={Oa(t)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}>
                <Vt systemName="archivebox"font={24}foregroundStyle={t.accent}/>
              </Ri>
              <Be alignment="leading"spacing={3}>
                <Te font={12}fontWeight="heavy"foregroundStyle={t.muted}>
                  {u(n,"dataLastBackupLabel")}
                </Te>
                {h?<Te font={30}fontWeight="heavy"fontWidth="condensed"monospacedDigit={!0}foregroundStyle={t.fg}lineLimit={1}>
                    {h}
                  </Te>:<Te font={20}fontWeight="heavy"foregroundStyle={t.muted}lineLimit={1}>
                    {u(n,"dataNoBackupYet")}
                  </Te>}
              </Be>
              <Nt/>
            </At>

            <Be frame={{height:16}}/>
            <Be spacing={10}frame={{maxWidth:"infinity"}}>
              <Ni icon="square.and.arrow.up"label={u(n,"dataBackupAndShare")}running={a==="backup"}dimmed={B&&a!=="backup"}palette={t}onTap={()=>{v("backup",e.onBackupAndShare,s)}}/>
              <Be frame={{maxWidth:"infinity"}}offset={{x:A,y:0}}animation={{animation:Animation.easeOut(.1),value:A}}>
                <Ni icon="icloud.and.arrow.up"label={E}muted={!C}running={a==="icloud"}dimmed={B&&a!=="icloud"}palette={t}onTap={()=>{C?v("icloud",e.onExportBackupToICloud,s):S(E)}}/>
              </Be>
            </Be>

            <Te font={12}foregroundStyle={t.subtle}padding={{top:10}}>
              {u(n,"dataBackupPlaintextNote")}
            </Te>

            <Us outcome={g}palette={t}/>

            <Be frame={{height:14}}/>
            <Lr fill={b}frame={{maxWidth:"infinity",height:1}}/>
            <Cn action={()=>{B||o("restore")}}buttonStyle="plain"disabled={B}frame={{maxWidth:"infinity"}}opacity={B?.42:1}>
              <At spacing={10}padding={{top:14,bottom:2}}frame={{maxWidth:"infinity"}}background="rgba(0, 0, 0, 0.001)">
                <Vt systemName="clock.arrow.circlepath"font={17}foregroundStyle={t.danger}/>
                <Te font={15}fontWeight="bold"foregroundStyle={t.fg}>
                  {u(n,"dataRestoreFromBackup")}
                </Te>
                <Nt/>
                <Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={t.subtle}/>
              </At>
            </Cn>
          </Mr>

          {}
          <Mr padding={16}palette={t}>
            <At spacing={12}frame={{maxWidth:"infinity"}}>
              <Ri frame={{width:36,height:36}}background={Oa(t)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                <Vt systemName="folder"font={17}foregroundStyle={t.accent}/>
              </Ri>
              <Te font={16}fontWeight="heavy"foregroundStyle={t.fg}lineLimit={1}>
                {u(n,"yoursVaultName")}
              </Te>
              <Nt/>
              <Te font={13}foregroundStyle={t.muted}lineLimit={1}>
                {w}
              </Te>
            </At>
            <Be frame={{height:14}}/>
            <At spacing={10}frame={{maxWidth:"infinity"}}>
              <Ni icon="arrow.up.to.line"label={u(n,"dataVaultExportBtn")}running={a==="vaultExport"}dimmed={B&&a!=="vaultExport"}palette={t}onTap={()=>{v("vaultExport",e.onExportVault,d)}}/>
              <Ni icon="tray.and.arrow.down"label={u(n,"dataVaultImportBtn")}running={a==="vaultImport"}dimmed={B&&a!=="vaultImport"}palette={t}onTap={()=>{v("vaultImport",e.onImportVaultInbox,d)}}/>
            </At>
            <Us outcome={c}palette={t}/>
          </Mr>

          {}
          {x?<Mr padding={16}palette={t}>
              <At spacing={12}frame={{maxWidth:"infinity"}}>
                <Ri frame={{width:36,height:36}}background={Oa(t)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                  <Vt systemName="checkmark.icloud"font={17}foregroundStyle={t.accent}/>
                </Ri>
                <Te font={16}fontWeight="heavy"foregroundStyle={t.fg}>
                  {u(n,"serverSync")}
                </Te>
                <Nt/>
                <Cn action={()=>{B||o("serverSettings")}}buttonStyle="plain"disabled={B}accessibilityLabel={u(n,"dataServerSettingsTooltip")}>
                  <Vt systemName="slider.horizontal.3"font={17}foregroundStyle={t.muted}frame={{width:32,height:32}}/>
                </Cn>
              </At>

              <Be frame={{height:14}}/>
              <At spacing={12}frame={{maxWidth:"infinity"}}>
                <Be alignment="leading"spacing={5}>
                  <Ra value={e.pendingSyncCount}fontSize={30}lineHeight={30}color={t.fg}reduceMotion={r}/>
                  <Te font={12}fontWeight="heavy"foregroundStyle={t.muted}>
                    {e.pendingSyncCount>0?u(n,"dataServerPendingCount"):u(n,"dataServerAllSynced")}
                  </Te>
                </Be>
                <Nt/>
                <Ni icon="arrow.triangle.2.circlepath"label={u(n,"dataServerSyncNow")}primary={!0}expand={!1}running={a==="serverSync"}dimmed={B&&a!=="serverSync"}palette={t}onTap={()=>{v("serverSync",e.onSyncServer,m)}}/>
              </At>

              <Te font={13}foregroundStyle={e.serverStatusError?t.danger:t.muted}padding={{top:12}}>
                {e.serverStatusError??(e.serverLatestBackupAt?u(n,"dataServerLatestSnapshot",{time:Vr(e.serverLatestBackupAt)}):u(n,"dataServerNoSnapshot"))}
              </Te>
              <Us outcome={f}palette={t}/>
            </Mr>:<Cn action={()=>{B||o("serverSettings")}}buttonStyle="plain"disabled={B}frame={{maxWidth:"infinity"}}>
              <At spacing={12}padding={16}frame={{maxWidth:"infinity"}}background={Ce(t)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Fa radius={24}color={t.border}/>}>
                <Ri frame={{width:36,height:36}}background={Fm(t)}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}>
                  <Vt systemName="icloud.slash"font={17}foregroundStyle={t.subtle}/>
                </Ri>
                <Te font={16}fontWeight="heavy"foregroundStyle={t.fg}>
                  {u(n,"serverSync")}
                </Te>
                <Nt/>
                <Te font={13}foregroundStyle={t.muted}>
                  {u(n,"dataServerUnconfigured")}
                </Te>
                <Vt systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={t.subtle}/>
              </At>
            </Cn>}
        </Be>
      </Bt>
    </Be>}function Ha({title:e,descText:n,descNode:t,statusText:r,statusError:o=!1,actionLabel:i,done:a,isNext:l,busy:g=!1,palette:s,onAction:c,extra:d}){return<Be alignment="leading"spacing={8}padding={{vertical:16}}frame={{maxWidth:"infinity",alignment:"leading"}}>
      <At spacing={8}>
        <Te font={19}fontWeight="bold"foregroundStyle={s.fg}>{e}</Te>
        {a?<Vt systemName="checkmark"font={14}foregroundStyle={s.accent}/>:null}
        <Nt/>
        <Cn action={c}buttonStyle="plain"disabled={g}opacity={g?.45:1}>
          <Te font={15}fontWeight="semibold"foregroundStyle={l?s.accent:s.fg}frame={{minHeight:44}}>{i}</Te>
        </Cn>
      </At>
      {t??(n?<Te font={15}foregroundStyle={s.muted}>{n}</Te>:null)}
      {d}
      {r?<Te font={14}foregroundStyle={o?s.danger:s.muted}>{r}</Te>:null}
    </Be>}function Um({dataActions:e,locale:n,palette:t,onBack:r}){let[o,i]=et(()=>{try{return!!Storage.get(H.skillsLinkCopied)}catch{return!1}}),[a,l]=et(!1),[g,s]=et(!1),[c,d]=et(!1),[f,m]=et(!1),[A,p]=et(!1),[y,k]=et(!1),[T,S]=et(!1),[v,B]=et(null),[C,E]=et(!1),[x,b]=et(0),[h,w]=et(()=>u(n,"skillsPresetCycleText")),D=Mi(null),R=Mi(null);js(()=>()=>{D.current&&clearTimeout(D.current),R.current&&clearTimeout(R.current)},[]);let M=o,W=a||!!e.lastVaultExportedAt,Q=g,X=c,I=[M,W,Q,X].indexOf(!1),J=a?u(n,"skillsStep2Status",{when:u(n,"skillsJustNow")}):e.lastVaultExportedAt?u(n,"skillsStep2Status",{when:Kd(e.lastVaultExportedAt)}):null,V=Wa(t),ee=[{label:u(n,"skillsPresetCycle"),text:u(n,"skillsPresetCycleText")},{label:u(n,"skillsPresetLib"),text:u(n,"skillsPresetLibText")},{label:u(n,"skillsPresetBench"),text:u(n,"skillsPresetBenchText")}];async function L(){await Pasteboard.setString(Jd);try{Storage.set(H.skillsLinkCopied,!0)}catch{}i(!0),k(!0),D.current&&clearTimeout(D.current),D.current=setTimeout(()=>k(!1),1500)}async function Z(){if(!f){m(!0);try{(await e.onExportVault()).tone!=="danger"&&l(!0)}finally{m(!1)}}}async function U(){let K=Zd(h,n);await Pasteboard.setString(K),s(!0),S(!0),R.current&&clearTimeout(R.current),R.current=setTimeout(()=>S(!1),1500)}async function Ie(){if(!A){p(!0);try{let K=await e.onImportVaultInbox();B(K.message),E(K.tone==="danger"),K.tone==="success"&&d(!0)}catch(K){B(K instanceof Error?K.message:String(K)),E(!0)}finally{p(!1)}}}return<Be spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={t.bg}>
      <At spacing={4}padding={{leading:6,trailing:18}}frame={{maxWidth:"infinity",height:50}}background={t.bg}>
        <Cn action={r}buttonStyle="plain">
          <Vt systemName="chevron.left"font={18}fontWeight="semibold"foregroundStyle={t.fg}frame={{width:34,height:34}}/>
        </Cn>
        <Te font={24}fontWeight="heavy"foregroundStyle={t.fg}>{u(n,"skillsTitle")}</Te>
        <Nt/>
      </At>

      <Bt palette={t}>
        <Be alignment="leading"spacing={0}padding={{leading:G.pageInset,trailing:G.pageInset,top:26,bottom:36}}>
          <Te font={17}foregroundStyle={t.muted}lineSpacing={4}padding={{bottom:12}}>
            {u(n,"skillsLead")}
          </Te>
            <Ha title={u(n,"skillsStep1Title")}descNode={<Te font={13.5}foregroundStyle={t.muted}styledText={{content:[u(n,"skillsStep1DescPrefix"),{content:"skills/yours-agent",fontDesign:"monospaced",fontWeight:"semibold",foregroundColor:t.fg},u(n,"skillsStep1DescSuffix")]}}/>}actionLabel={y?u(n,"serverCopied"):u(n,"skillsStep1Action")}done={M}isNext={I===0}palette={t}onAction={()=>{L()}}/>
            <Lr fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Ha title={u(n,"skillsStep2Title")}statusText={J}actionLabel={u(n,"skillsStep2Action")}done={W}isNext={I===1}busy={f}palette={t}onAction={()=>{Z()}}/>
            <Lr fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Ha title={u(n,"skillsStep3Title")}actionLabel={T?u(n,"serverCopied"):u(n,"skillsStep3Action")}done={Q}isNext={I===2}palette={t}onAction={()=>{U()}}extra={<Be alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
                  <Be alignment="leading"spacing={6}padding={14}frame={{maxWidth:"infinity",alignment:"leading"}}background={t.panel}clipShape={{type:"rect",cornerRadius:16}}>
                      <Te font={14}foregroundStyle={t.fg}styledText={{content:[u(n,"skillsPromptPrefix"),{content:"$yours-agent",fontDesign:"monospaced",fontWeight:"semibold",foregroundColor:t.fg},u(n,"skillsPromptMiddle")]}}/>
                      <Wm title={u(n,"skillsStep3Title")}value={h}onChanged={K=>{w(K),s(!1),b(null)}}axis="vertical"lineLimit={{min:1,max:4}}font={14}foregroundStyle={t.fg}tint={t.fg}/>
                  </Be>

                  <Hm spacing={12}padding={{top:8}}>
                    {ee.map((K,Xt)=>{let Un=x===Xt;return<Cn key={K.label}action={()=>{s(!1),b(Xt),w(K.text)}}buttonStyle="plain">
                          <Be spacing={3}>
                            <Te font={14}fontWeight={Un?"bold":"medium"}foregroundStyle={Un?t.accent:t.muted}padding={{vertical:8}}>
                              {K.label}
                            </Te>
                          </Be>
                        </Cn>})}
                  </Hm>
                </Be>}/>
            <Lr fill={V}frame={{maxWidth:"infinity",height:1}}/>
            <Ha title={u(n,"skillsStep4Title")}descText={u(n,"skillsStep4Desc")}statusText={v}statusError={C}actionLabel={u(n,"skillsStep4Action")}done={X}isNext={I===3}busy={A}palette={t}onAction={()=>{Ie()}}/>
        </Be>
      </Bt>
    </Be>}function Ym({mode:e,locale:n,palette:t,onChanged:r}){let o=[{value:"light",label:u(n,"themeLight")},{value:"dark",label:u(n,"themeDark")},{value:"system",label:u(n,"settingsAppearanceSystem")}];return<At spacing={0}padding={3}frame={{width:162,height:34}}background={t.bg}clipShape={{type:"capsule",style:"continuous"}}overlay={<Ys cornerRadius={17}style="continuous"fill="clear"stroke={{shapeStyle:t.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
      {o.map(i=>{let a=i.value===e;return<Cn key={i.value}action={()=>{HapticFeedback.selection(),r(i.value)}}buttonStyle="plain"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
            <At frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={a?t.elevated:"clear"}clipShape={{type:"capsule",style:"continuous"}}overlay={a?<Ys cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:t.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>:void 0}>
              <Nt/>
              <Te font={12.5}fontWeight={a?"heavy":"semibold"}foregroundStyle={a?t.fg:t.muted}lineLimit={1}>
                {i.label}
              </Te>
              <Nt/>
            </At>
          </Cn>})}
    </At>}function _d({onExit:e,summary:n,volumeRange:t,onChangeVolumeRange:r,themeMode:o,onChangeThemeMode:i,localeSetting:a,locale:l,onChangeLocale:g,reduceMotion:s,dataActions:c,palette:d,onOpenSheet:f}){let[m,A]=et("main"),p=l??qi(a);if(m==="data")return<Qm dataActions={c}locale={p}palette={d}reduceMotion={s}onOpenSheet={f}onBack={()=>A("main")}/>;if(m==="skills")return<Um dataActions={c}locale={p}palette={d}onBack={()=>A("main")}/>;if(m==="language"){let S=[{value:"system",label:u(p,"languageSystem")},{value:"zh",label:"简体中文"},{value:"en",label:"English"},{value:"ja",label:"日本語"}];return<Be spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={d.bg}>
        <Xs title={u(p,"language")}palette={d}onBack={()=>A("settings")}/>
        <Bt palette={d}>
          <Be alignment="leading"spacing={0}padding={{leading:G.pageInset,trailing:G.pageInset,top:8,bottom:28}}>
            <Mr padding={0}palette={d}>
              {S.map((v,B)=>{let C=a===v.value;return<Be key={v.value}spacing={0}frame={{maxWidth:"infinity"}}>
                    <Cn action={()=>{HapticFeedback.selection(),g(v.value)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                      <At spacing={12}padding={{horizontal:16,vertical:14}}frame={{maxWidth:"infinity",minHeight:54}}background="rgba(0, 0, 0, 0.001)">
                        <Te font={15}foregroundStyle={d.fg}>
                          {v.label}
                        </Te>
                        <Nt/>
                        <Vt systemName={C?"largecircle.fill.circle":"circle"}font={19}foregroundStyle={C?d.accent:d.subtle}/>
                      </At>
                    </Cn>
                    {B<S.length-1?<At padding={{horizontal:16}}frame={{maxWidth:"infinity"}}>
                        <Lr fill={d.border}frame={{maxWidth:"infinity",height:1}}/>
                      </At>:null}
                  </Be>})}
            </Mr>
          </Be>
        </Bt>
      </Be>}if(m==="settings"){let S=a==="system"?u(p,"languageSystem"):a==="zh"?"简体中文":a==="en"?"English":"日本語",v=Wa(d);return<Be spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={d.bg}>
        <Xs title={u(p,"settingsTitle")}palette={d}onBack={()=>A("main")}/>
        <Bt palette={d}>
          <Be alignment="leading"spacing={0}padding={{leading:G.pageInset,trailing:G.pageInset,top:8,bottom:28}}>
            <Mr padding={0}palette={d}>
              <Ho icon="moon"title={u(p,"appearanceTitle")}showChevron={!1}trailing={<Ym mode={o}locale={p}palette={d}onChanged={i}/>}palette={d}/>
              <Lr fill={v}frame={{maxWidth:"infinity",height:1}}/>
              <Ho icon="globe"title={u(p,"language")}trailingValue={S}palette={d}onTap={()=>A("language")}/>
            </Mr>
          </Be>
        </Bt>
      </Be>}let y=Gd(n.firstWorkoutDayKey,n.totalWorkoutDays,p),k=qd(c.lastBackupAt,new Date,p),T=Wa(d);return<Bt palette={d}>
      <Be alignment="leading"spacing={0}padding={{leading:G.pageInset,trailing:G.pageInset,top:12,bottom:28}}>
        {}
        <At padding={{bottom:14}}>
          <Te font={28}fontWeight="bold"foregroundStyle={d.fg}>
            {u(p,"profileTitle")}
          </Te>
          <Nt/>
        </At>

        {}
        <Mr padding={18}palette={d}>
          <At alignment="bottom"spacing={12}frame={{maxWidth:"infinity"}}>
            <Te font={14}fontWeight="bold"foregroundStyle={d.muted}padding={{bottom:4}}>
              {u(p,"profileCompanionPrefix")}
            </Te>
            <Nt/>
            <At alignment="bottom"spacing={4}>
              <Ra value={n.totalWorkoutDays}fontSize={34}lineHeight={34}color={d.fg}reduceMotion={s}/>
              <Te font={13}fontWeight="heavy"foregroundStyle={d.muted}padding={{bottom:3}}>
                {u(p,"profileDaysUnit")}
              </Te>
            </At>
          </At>
          {y?<Te font={12}fontWeight="bold"foregroundStyle={d.subtle}padding={{top:6}}>
              {y}
            </Te>:null}
        </Mr>

        <Be frame={{height:14}}/>

        {}
        <Be alignment="center"spacing={0}padding={{leading:16,trailing:16,top:16,bottom:18}}frame={{maxWidth:"infinity"}}background={Ce(d)}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Fa radius={24}color={d.border}/>}>
          <Te font={12}fontWeight="heavy"kerning={.48}foregroundStyle={d.muted}>
            {u(p,"profileVolumeTitle")}
          </Te>
          <Be frame={{height:12}}/>
          <At alignment="bottom"spacing={6}>
            <Ra value={n.volumeByRange[t]}fontSize={58}lineHeight={58}letterSpacing={-.58}color={d.fg}reduceMotion={s}/>
            <Te font={20}fontWeight="heavy"fontWidth="condensed"foregroundStyle={d.muted}padding={{bottom:6}}>
              {u(p,"workoutUnitKg")}
            </Te>
          </At>
          <Be frame={{height:18}}/>
          <Be frame={{width:238}}>
            <Yr options={[{value:"day",label:u(p,"profileRangeDay")},{value:"week",label:u(p,"profileRangeWeek")},{value:"month",label:u(p,"profileRangeMonth")},{value:"year",label:u(p,"profileRangeYear")}]}selected={t}onSelect={r}/>
          </Be>
        </Be>

        <Be frame={{height:14}}/>

        {}
        <Mr padding={0}palette={d}>
          <Ho icon="externaldrive"title={u(p,"dataManagement")}trailingValue={k}palette={d}onTap={()=>A("data")}/>
          <Lr fill={T}frame={{maxWidth:"infinity",height:1}}/>
          <Ho icon="folder.badge.plus"title={u(p,"profileSkillsTitle")}palette={d}onTap={()=>A("skills")}/>
          <Lr fill={T}frame={{maxWidth:"infinity",height:1}}/>
          <Ho icon="info.circle"title={u(p,"aboutYours")}trailingValue={Ma}trailingNumeric={!0}palette={d}onTap={()=>f("about")}/>
        </Mr>

        <Be frame={{height:14}}/>

        {}
        <Mr padding={0}palette={d}>
          <Ho icon="gearshape"title={u(p,"settingsTitle")}palette={d}onTap={()=>A("settings")}/>
        </Mr>

        <Cn action={e}buttonStyle="plain"padding={{top:20}}>
          <Te font={16}fontWeight="semibold"foregroundStyle={d.fg}frame={{maxWidth:"infinity",minHeight:48}}background={<Ft palette={d}radius={24}/>}>
            {be(p,"退出有思","Exit Yours","Yoursを終了")}
          </Te>
        </Cn>
      </Be>
    </Bt>}import{Button as Kr,DragGesture as Xm,FlowLayout as Jm,HStack as Rn,Image as Zr,Rectangle as Qa,RoundedRectangle as Sc,SecureField as Gm,Spacer as Pn,Text as Je,TextField as $d,VStack as Xe,ZStack as Tc,useEffect as wc,useRef as xc,useState as Ht}from"scripting";function Vm(e){return e.brightness==="light"?"rgba(63, 143, 91, 0.16)":"rgba(95, 170, 115, 0.18)"}function Km(e){return e.brightness==="light"?"rgba(230, 230, 233, 0.70)":"rgba(56, 55, 71, 0.70)"}function Hr({radius:e,color:n,lineWidth:t=1}){return<Sc cornerRadius={e}style="continuous"fill="clear"stroke={{shapeStyle:n,strokeStyle:{lineWidth:t}}}allowsHitTesting={!1}/>}function Ec({label:e,onPressed:n,primary:t=!1,enabled:r=!0,palette:o}){let i=t?"#FFFFFF":o.fg,a=t?o.accent:o.surface;return<Kr action={()=>{r&&n()}}buttonStyle="plain"disabled={!r}frame={{maxWidth:"infinity"}}opacity={r?1:.4}>
      <Rn padding={{horizontal:16}}frame={{maxWidth:"infinity",height:50}}background={a}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={t?void 0:<Hr radius={16}color={o.border}/>}>
        <Pn/>
        <Je font={15}fontWeight="heavy"foregroundStyle={i}lineLimit={1}>
          {e}
        </Je>
        <Pn/>
      </Rn>
    </Kr>}function Gs({locked:e=!1,isLandscapeTablet:n=!1,palette:t,onDismiss:r,children:o}){return<Tc alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      <Qa fill="rgba(0, 0, 0, 0.34)"frame={{maxWidth:"infinity",maxHeight:"infinity"}}onTapGesture={()=>{e||r()}}/>
      <Xe alignment="center"spacing={0}padding={{leading:8,trailing:8,bottom:8}}frame={{maxWidth:n?520:"infinity"}}>
        <Xe alignment="leading"spacing={0}padding={{leading:20,trailing:20,top:10,bottom:22}}frame={{maxWidth:"infinity"}}background={t.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Hr radius={28}color={t.border}/>}shadow={{color:"rgba(0, 0, 0, 0.22)",radius:24,y:12}}>
          <Rn frame={{maxWidth:"infinity"}}padding={{bottom:14}}background="rgba(0, 0, 0, 0.001)"gesture={Xm({minDistance:8}).onEnded(i=>{!e&&i.translation.height>44&&r()})}>
            <Pn/>
            <Sc cornerRadius={3}fill={t.border}frame={{width:38,height:5}}/>
            <Pn/>
          </Rn>
          {o}
        </Xe>
      </Xe>
    </Tc>}function Js({icon:e,title:n,value:t,failed:r,palette:o,onTap:i}){let a=r?o.danger:o.muted;return<Kr action={i}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      <Rn spacing={12}padding={{horizontal:16,vertical:8}}frame={{maxWidth:"infinity",minHeight:56}}background="rgba(0, 0, 0, 0.001)">
        <Zr systemName={e}font={17}foregroundStyle={o.muted}frame={{width:20}}/>
        <Je font={15}fontWeight="bold"foregroundStyle={o.fg}lineLimit={1}>
          {n}
        </Je>
        <Pn/>
        {t?<Je font={13}foregroundStyle={a}lineLimit={1}>
            {t}
          </Je>:null}
        <Zr systemName="arrow.up.right.square"font={15}foregroundStyle={o.subtle}/>
      </Rn>
    </Kr>}function Cc({locale:e,palette:n,isLandscapeTablet:t=!1,onDismiss:r}){let[o,i]=Ht(null),a=xc(null);wc(()=>()=>{a.current&&clearTimeout(a.current)},[]);async function l(s,c){let d=!1;try{d=await Safari.openURL(c)}catch{d=!1}d||(a.current&&clearTimeout(a.current),i(s),a.current=setTimeout(()=>i(null),2e3))}let g=Km(n);return<Gs isLandscapeTablet={t}palette={n}onDismiss={r}>
      <Xe alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
        <Rn spacing={14}padding={{top:4,bottom:18}}frame={{maxWidth:"infinity"}}>
          <Ur size={58}palette={n}/>
          <Xe alignment="leading"spacing={3}>
            <Je font={22}fontWeight="heavy"foregroundStyle={n.fg}>
              {u(e,"aboutBrandTitle")}
            </Je>
            <Je font={13}foregroundStyle={n.muted}>
              {u(e,"aboutVersionLine",{version:Ma})}
            </Je>
          </Xe>
          <Pn/>
        </Rn>

        <Xe alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}background={n.panel}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Hr radius={24}color={n.border}/>}>
          <Js icon="globe"title={u(e,"aboutWebsiteTitle")}value={o==="web"?u(e,"aboutLinkOpenFailed"):Qs(Fs)}failed={o==="web"}palette={n}onTap={()=>{l("web",Fs)}}/>
          <Qa fill={g}frame={{maxWidth:"infinity",height:1}}/>
          <Js icon="checkmark.shield"title={u(e,"privacyPolicy")}value={o==="privacy"?u(e,"aboutLinkOpenFailed"):null}failed={o==="privacy"}palette={n}onTap={()=>{l("privacy",jd)}}/>
          <Qa fill={g}frame={{maxWidth:"infinity",height:1}}/>
          <Js icon="chevron.left.forwardslash.chevron.right"title={u(e,"aboutGithubTitle")}value={o==="github"?u(e,"aboutLinkOpenFailed"):Qs(zs)}failed={o==="github"}palette={n}onTap={()=>{l("github",zs)}}/>
        </Xe>
      </Xe>
    </Gs>}function Ac({icon:e,title:n,subtitle:t,enabled:r,palette:o,onTap:i}){return<Kr action={()=>{r&&i()}}buttonStyle="plain"disabled={!r}frame={{maxWidth:"infinity"}}opacity={r?1:.45}>
      <Rn spacing={12}padding={{horizontal:16,vertical:10}}frame={{maxWidth:"infinity",minHeight:66}}background={Ce(o)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Hr radius={18}color={o.border}/>}>
        <Zr systemName={e}font={20}foregroundStyle={o.accent}frame={{width:24}}/>
        <Xe alignment="leading"spacing={2}>
          <Je font={15}fontWeight="heavy"foregroundStyle={o.fg}lineLimit={1}>
            {n}
          </Je>
          <Je font={12}foregroundStyle={o.muted}lineLimit={2}>
            {t}
          </Je>
        </Xe>
        <Pn/>
        <Zr systemName="chevron.right"font={14}fontWeight="semibold"foregroundStyle={o.subtle}/>
      </Rn>
    </Kr>}function Pc({iCloudStatus:e,latestICloudExportedAt:n,locale:t,palette:r,isLandscapeTablet:o=!1,onPickFile:i,onPickICloud:a,onRestoreFile:l,onDismiss:g}){let[s,c]=Ht("source"),[d,f]=Ht(null),[m,A]=Ht(!1),[p,y]=Ht(!1),[k,T]=Ht(null),[S,v]=Ht("");async function B(h){if(!(m||p)){A(!0),T(null);try{let w=h?await a():await i();if(!w){A(!1);return}f(w),c("confirm")}catch(w){T(w instanceof Error?w.message:String(w))}finally{A(!1)}}}async function C(){if(!(!d||p)){y(!0),T(null);try{let h=await l(d);v(h.safetyBackupName),c("done")}catch(h){T(h instanceof Error?h.message:String(h))}finally{y(!1)}}}let E=e.available,x=E?n?u(t,"restoreSourceICloudRecent",{time:Vr(n)}):u(t,"restoreSourceICloudPick"):e.state==="signedOut"?u(t,"dataICloudSignedOut"):u(t,"dataICloudUnavailable"),b=[];return d?.name&&b.push(d.name),d?.modifiedAtMs&&b.push(Vr(d.modifiedAtMs)),d?.fromICloud&&b.push(u(t,"restoreSourceICloud")),<Gs locked={p}isLandscapeTablet={o}palette={r}onDismiss={g}>
      {s==="source"?<Xe alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
          <Je font={24}fontWeight="heavy"foregroundStyle={r.fg}>
            {u(t,"restoreSourceTitle")}
          </Je>
          <Xe frame={{height:14}}/>
          <Ac icon="doc"title={u(t,"restoreSourceFile")}subtitle={u(t,"restoreSourceFileSub")}enabled={!m}palette={r}onTap={()=>{B(!1)}}/>
          <Xe frame={{height:10}}/>
          <Ac icon="icloud"title={u(t,"restoreSourceICloud")}subtitle={x}enabled={!m&&E}palette={r}onTap={()=>{B(!0)}}/>
          {k?<Je font={13}fontWeight="bold"foregroundStyle={r.danger}padding={{top:10}}>
              {k}
            </Je>:null}
        </Xe>:s==="confirm"?<Xe alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
          <Je font={24}fontWeight="heavy"foregroundStyle={r.fg}>
            {u(t,"restoreConfirmTitle")}
          </Je>
          <Xe frame={{height:14}}/>
          <Rn spacing={12}padding={{horizontal:16,vertical:14}}frame={{maxWidth:"infinity"}}background={Ce(r)}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Hr radius={18}color={r.border}/>}>
            <Zr systemName="archivebox"font={20}foregroundStyle={r.accent}/>
            <Xe alignment="leading"spacing={2}>
              <Je font={15}fontWeight="heavy"foregroundStyle={r.fg}>
                {u(t,"restoreDefaultLabel")}
              </Je>
              {b.length>0?<Je font={13}foregroundStyle={r.muted}lineLimit={2}>
                  {b.join(" · ")}
                </Je>:null}
            </Xe>
            <Pn/>
          </Rn>
          <Je font={14}foregroundStyle={r.muted}lineSpacing={4}padding={{top:12}}>
            {u(t,"restoreConfirmWarn")}
          </Je>
          {k?<Je font={13}fontWeight="bold"foregroundStyle={r.danger}padding={{top:10}}>
              {k}
            </Je>:null}
          <Xe frame={{height:18}}/>
          <Eo title={p?u(t,"restoreInProgress"):u(t,"restoreHoldAction")}holdHint={u(t,"restoreHoldAction")}durationMs={1300}danger={!0}expand={!0}locale={t}palette={r}onConfirm={()=>{C()}}/>
        </Xe>:<Xe alignment="center"spacing={0}frame={{maxWidth:"infinity"}}>
          <Xe frame={{height:8}}/>
          <Tc frame={{width:58,height:58}}background={Vm(r)}clipShape="circle">
            <Zr systemName="checkmark"font={26}fontWeight="bold"foregroundStyle={r.success}/>
          </Tc>
          <Xe frame={{height:12}}/>
          <Je font={20}fontWeight="heavy"foregroundStyle={r.fg}>
            {u(t,"restoreDoneTitle")}
          </Je>
          {S?<Je font={13}foregroundStyle={r.muted}multilineTextAlignment="center"padding={{top:6}}>
              {u(t,"restoreDoneSafety",{name:S})}
            </Je>:null}
          <Xe frame={{height:22}}/>
          <Ec label={u(t,"restoreDoneOk")}primary={!0}palette={r}onPressed={g}/>
        </Xe>}
    </Gs>}function Dc({initialUrl:e,initialToken:n,locale:t,palette:r,isLandscapeTablet:o=!1,onTestConnection:i,onCopyDiagnostics:a,onSave:l,onDismiss:g}){let[s,c]=Ht(e),[d,f]=Ht(n),[m,A]=Ht(!0),[p,y]=Ht(!1),[k,T]=Ht(!1),[S,v]=Ht(!1),[B,C]=Ht(!1),[E,x]=Ht(!1),[b,h]=Ht(null),[w,D]=Ht(!1),R=xc(null);wc(()=>()=>{R.current&&clearTimeout(R.current)},[]);let M=e.trim().length>0,W=s.trim().length>0;function Q(){C(!1),x(!1),h(null)}async function X(){if(!(!W||S)){v(!0),Q();try{let L=await i({baseUrl:s.trim(),apiToken:d.trim()});C(L.available),x(!L.available),h(L.available?L:null)}catch{C(!1),x(!0),h(null)}finally{v(!1)}}}async function I(){await a({baseUrl:s.trim(),apiToken:d.trim()}),R.current&&clearTimeout(R.current),D(!0),R.current=setTimeout(()=>D(!1),1500)}async function J(){await l({baseUrl:s.trim(),apiToken:d.trim()},b),g()}async function V(){await l({baseUrl:"",apiToken:""},null),g()}let ee=S?r.subtle:B?r.success:r.danger;return<Gs isLandscapeTablet={o}palette={r}onDismiss={g}>
      <Xe alignment="leading"spacing={0}frame={{maxWidth:"infinity"}}>
        <Je font={24}fontWeight="heavy"foregroundStyle={r.fg}>
          {u(t,"serverSync")}
        </Je>

        <Xe frame={{height:16}}/>
        <Je font={12}fontWeight="heavy"foregroundStyle={r.muted}>
          {u(t,"serverFieldUrl")}
        </Je>
        <Xe frame={{height:8}}/>
        <Rn padding={{horizontal:14,vertical:12}}frame={{maxWidth:"infinity"}}background={Ce(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Hr radius={16}color={p?r.accent:r.border}lineWidth={p?1.5:1}/>}>
          <$d title={u(t,"serverFieldUrl")}prompt="https://backup.example.com"value={s}onChanged={L=>{c(L),Q()}}autofocus={!M}onFocus={()=>y(!0)}onBlur={()=>y(!1)}font={15}foregroundStyle={r.fg}tint={r.accent}/>
        </Rn>

        <Xe frame={{height:18}}/>
        <Rn spacing={5}>
          <Je font={12}fontWeight="heavy"foregroundStyle={r.muted}>
            {u(t,"serverFieldApiKey")}
          </Je>
          <Je font={12}fontWeight="bold"foregroundStyle={r.subtle}>
            {u(t,"serverFieldOptional")}
          </Je>
          <Pn/>
        </Rn>
        <Xe frame={{height:8}}/>
        <Rn spacing={8}padding={{leading:14,trailing:10,vertical:10}}frame={{maxWidth:"infinity"}}background={Ce(r)}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Hr radius={16}color={k?r.accent:r.border}lineWidth={k?1.5:1}/>}>
          {m?<Gm title={u(t,"serverFieldApiKey")}prompt={u(t,"serverFieldApiKeyHint")}value={d}onChanged={L=>{f(L),Q()}}onFocus={()=>T(!0)}onBlur={()=>T(!1)}/>:<$d title={u(t,"serverFieldApiKey")}prompt={u(t,"serverFieldApiKeyHint")}value={d}onChanged={L=>{f(L),Q()}}onFocus={()=>T(!0)}onBlur={()=>T(!1)}font={15}foregroundStyle={r.fg}tint={r.accent}/>}
          <Pn/>
          <Kr action={()=>A(L=>!L)}buttonStyle="plain"accessibilityLabel={m?u(t,"serverShowKeyTooltip"):u(t,"serverHideKeyTooltip")}>
            <Zr systemName={m?"eye":"eye.slash"}font={16}foregroundStyle={m?r.subtle:r.accent}frame={{width:28,height:28}}/>
          </Kr>
        </Rn>

        <Xe frame={{height:16}}/>
        <Rn spacing={12}frame={{maxWidth:"infinity"}}>
          <Kr action={()=>{X()}}buttonStyle="plain"disabled={!W||S}opacity={W&&!S?1:.45}>
            <Rn padding={{horizontal:16}}frame={{height:42}}background={Ce(r)}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Hr radius={14}color={r.border}/>}>
              <Je font={14}fontWeight="heavy"foregroundStyle={r.fg}lineLimit={1}>
                {u(t,"serverTestBtn")}
              </Je>
            </Rn>
          </Kr>

          {S||B||E?<Jm spacing={7}horizontalSpacing={7}verticalSpacing={4}>
              <Qa fill={ee}frame={{width:8,height:8}}clipShape="circle"/>
              {S?null:<Je font={13}fontWeight="bold"foregroundStyle={r.muted}lineLimit={1}>
                  {B?u(t,"serverTestAvailable",{count:b?.eventCount??0}):u(t,"serverTestFailed")}
                </Je>}
              {B||E?<Kr action={()=>{I()}}buttonStyle="plain">
                  <Je font={13}fontWeight="heavy"foregroundStyle={r.accent}lineLimit={1}>
                    {w?u(t,"serverCopied"):u(t,"serverCopyDiagnostics")}
                  </Je>
                </Kr>:null}
            </Jm>:null}
          <Pn/>
        </Rn>

        <Xe frame={{height:22}}/>
        <Ec label={u(t,"commonSave")}primary={!0}palette={r}onPressed={()=>{J()}}/>

        {M?<Rn padding={{top:10}}frame={{maxWidth:"infinity"}}>
            <Pn/>
            <Kr action={()=>{V()}}buttonStyle="plain">
              <Je font={15}fontWeight="heavy"foregroundStyle={r.danger}>
                {u(t,"serverClearBtn")}
              </Je>
            </Kr>
            <Pn/>
          </Rn>:null}
      </Xe>
    </Gs>}import{Button as Fn,DragGesture as Tp,GeometryReader as Ep,HStack as Tn,Image as Qo,RoundedRectangle as Qn,Spacer as Yt,Text as He,TextField as Dr,VStack as Ct,ZStack as Ar,useEffect as Cp,useState as Sr}from"scripting";function Bc(e,n,t){if(!e.active||e.targetFlat!==n||e.highlightUntilMs==null)return null;let r=e.highlightUntilMs-1100;return t>=r&&t<r+1e3?r:null}function Wn(){return{active:!1,startedAtMs:0,plannedSeconds:0,deadlineMs:0,targetFlat:null,sourceLogId:null,overtimeTriggered:!1,highlightUntilMs:null}}function Ic(e,n,t,r){let o=Math.max(0,Math.min(3600,Math.round(n)));return o<=0||t==null?Wn():{active:!0,startedAtMs:e,plannedSeconds:o,deadlineMs:e+o*1e3,targetFlat:t,sourceLogId:r,overtimeTriggered:!1,highlightUntilMs:null}}function Nc(e,n,t){if(!e.active)return e;let r=Math.max(0,(t-e.startedAtMs)/1e3),o=e.plannedSeconds+n,i=Math.ceil(r)+5;if(n<0){if(e.plannedSeconds<=i)return e;o=Math.max(i,o)}else o=Math.min(3600,Math.max(5,o));let a=e.startedAtMs+o*1e3,l=t>=a;return{...e,plannedSeconds:o,deadlineMs:a,adjusted:e.adjusted||o!==e.plannedSeconds,highlightUntilMs:l?e.highlightUntilMs:null}}function Li(e,n){if(!e.active||e.plannedSeconds<=0)return{nextState:e,snapshot:{active:!1,targetFlat:null,remainingSeconds:0,overtimeSeconds:0,isOvertime:!1,progress:0,elapsedSeconds:0,plannedSeconds:0,shouldFireOvertimeHaptic:!1,isHighlighted:!1}};let t=Math.max(0,n-e.startedAtMs),r=e.deadlineMs-n,o=r<=0,i=!1,a=e;o&&!e.overtimeTriggered&&(i=!0,a={...e,overtimeTriggered:!0,highlightUntilMs:n+1100});let l=o?-Math.floor(-r/1e3):Math.ceil(r/1e3),g=o?Math.floor(-r/1e3):0,s=Math.max(0,Math.min(1,r/(e.plannedSeconds*1e3))),c=a.highlightUntilMs!=null&&n<a.highlightUntilMs;return{nextState:a,snapshot:{active:!0,targetFlat:e.targetFlat,remainingSeconds:l,overtimeSeconds:g,isOvertime:o,progress:s,elapsedSeconds:Math.floor(t/1e3),plannedSeconds:e.plannedSeconds,shouldFireOvertimeHaptic:i,isHighlighted:c}}}function Ua(e){let n=e<0,t=Math.abs(Math.floor(e)),r=Math.floor(t/60),o=t%60,i=`${r}:${String(o).padStart(2,"0")}`;return n?`+${i}`:i}import{Button as $r,Canvas as Hi,Circle as Zm,DragGesture as _m,HStack as Pr,Image as Vs,Rectangle as Hc,RoundedRectangle as Or,Spacer as Ao,Text as Ot,TextField as $m,TimelineCanvas as Ks,VStack as Ap,ZStack as Dn,useEffect as qs,useRef as Sp,useState as Oi}from"scripting";function Rc(e,n,t){let r=t?.padX??6,o=t?.gapIn??2,i=t?.gapOut??5,a=[],l=[];if(n.length>0&&e>r*2){let A=n.reduce((p,y)=>p+Math.max(1,y),0);if(A>0){let p=Math.max(1,e-r*2-i*Math.max(0,n.length-1)),y=r;for(let k of n){let T=Math.max(1,k),S=p*T/A,v=Math.max(2,(S-o*Math.max(0,T-1))/T);for(let B=0;B<T;B++)a.push({x:y,y:5,width:v,height:16}),l.push(y+v/2),y+=v+o;y+=i-o}}}let g=l.length===0,s=g?0:l[0],c=g?0:l[l.length-1];return{width:e,segs:a,centers:l,isEmpty:g,minX:s,maxX:c,clampX:A=>g?0:Math.max(s,Math.min(c,A)),xFor:A=>{if(g)return 0;if(l.length===1)return l[0];let p=Math.max(0,Math.min(l.length-1,A)),y=Math.min(l.length-2,Math.floor(p));return l[y]+(l[y+1]-l[y])*(p-y)},posFor:A=>{if(l.length<=1||A<=l[0])return 0;for(let p=0;p<l.length-1;p++){let y=l[p],k=l[p+1];if(A<=k){let T=k-y;return T<=1e-4?p:p+(A-y)/T}}return l.length-1}}}function bp(e){let n=e.replace("#",""),t=parseInt(n.slice(0,2),16)||0,r=parseInt(n.slice(2,4),16)||0,o=parseInt(n.slice(4,6),16)||0;return[t,r,o]}function Rt(e,n){let[t,r,o]=bp(e);return`rgba(${t}, ${r}, ${o}, ${n})`}function vp(e,n){return e==="done"?n.success:e==="expected"?n.accent:n.subtle}function _r(e,n,t,r,o,i){let a=Math.min(i,r/2,o/2);e.beginPath(),e.moveTo(n+a,t),e.lineTo(n+r-a,t),e.quadraticCurveTo(n+r,t,n+r,t+a),e.lineTo(n+r,t+o-a),e.quadraticCurveTo(n+r,t+o,n+r-a,t+o),e.lineTo(n+a,t+o),e.quadraticCurveTo(n,t+o,n,t+o-a),e.lineTo(n,t+a),e.quadraticCurveTo(n,t,n+a,t),e.closePath()}function Fc({setNumber:e,status:n,statusColor:t,cardCenterY:r,parallaxDx:o,palette:i}){let a=i.brightness==="light",l=a?.5:.62,g=Math.max(88,r-220);return<Dn alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity",alignment:"topLeading"}}allowsHitTesting={!1}clipped={!0}>
      {}
      <Hi opaque={!1}allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(s,c)=>{let d=c.width/2,f=r,A=s.createRadialGradient(d,f,0,d,f,270);a?n==="pending"?(A.addColorStop(0,Rt(t,.22)),A.addColorStop(.55,Rt(t,.09)),A.addColorStop(1,Rt(t,0))):(A.addColorStop(0,Rt(t,.36)),A.addColorStop(.55,Rt(t,.15)),A.addColorStop(1,Rt(t,0))):(A.addColorStop(0,Rt(t,.54)),A.addColorStop(.52,Rt(t,.26)),A.addColorStop(1,Rt(t,0))),s.fillStyle=A,s.fillRect(0,0,c.width,c.height)}}/>

      {}
      <Pr frame={{maxWidth:"infinity"}}padding={{top:g,trailing:e===1?8:-16}}>
        <Ao/>
        <Ot font={480}fontWeight="heavy"fontWidth="condensed"kerning={e>=10?-24:0}fixedSize={!0}lineLimit={1}foregroundStyle={t}opacity={l}offset={{x:o,y:0}}>
          {String(e)}
        </Ot>
      </Pr>
    </Dn>}function Qc({width:e,height:n,radius:t=30,status:r,dimAlpha:o=0,palette:i,children:a}){let l=i.brightness==="light",g=vp(r,i);return<Dn frame={{width:e,height:n}}clipShape={{type:"rect",cornerRadius:t,style:"continuous"}}shadow={{color:l?"rgba(30, 30, 36, 0.14)":"rgba(0, 0, 0, 0.50)",radius:28,y:14}}>
      {}
      <Hi opaque={!1}allowsHitTesting={!1}frame={{width:e,height:n}}draw={(s,c)=>{let d=c.width,f=c.height,m=s.createLinearGradient(0,0,d*.55,f);if(l?r==="expected"?(m.addColorStop(0,"rgba(255, 255, 255, 0.90)"),m.addColorStop(.52,"rgba(255, 248, 242, 0.78)"),m.addColorStop(1,"rgba(255, 244, 234, 0.86)")):r==="done"?(m.addColorStop(0,"rgba(255, 255, 255, 0.90)"),m.addColorStop(.52,"rgba(243, 252, 246, 0.78)"),m.addColorStop(1,"rgba(235, 249, 240, 0.86)")):(m.addColorStop(0,"rgba(255, 255, 255, 0.92)"),m.addColorStop(.52,"rgba(248, 248, 251, 0.80)"),m.addColorStop(1,"rgba(244, 244, 248, 0.88)")):(m.addColorStop(0,"rgba(44, 44, 58, 0.78)"),m.addColorStop(.52,"rgba(32, 32, 44, 0.68)"),m.addColorStop(1,"rgba(38, 38, 52, 0.74)")),s.fillStyle=m,s.fillRect(0,0,d,f),!l){let p=s.createRadialGradient(d*.82,f*.86,0,d*.82,f*.86,d*.85);p.addColorStop(0,Rt(g,r==="pending"?.08:.16)),p.addColorStop(1,Rt(g,0)),s.fillStyle=p,s.fillRect(0,0,d,f)}let A=s.createRadialGradient(d*.3,-f*.06,0,d*.3,-f*.06,d*.75);A.addColorStop(0,l?"rgba(255, 255, 255, 0.30)":"rgba(255, 255, 255, 0.12)"),A.addColorStop(.65,"rgba(255, 255, 255, 0)"),s.fillStyle=A,s.fillRect(0,0,d,f)}}/>

      {a??null}

      {}
      <Hi opaque={!1}allowsHitTesting={!1}frame={{width:e,height:n}}draw={(s,c)=>{let d=c.width,f=c.height,m=r==="done"?i.success:i.accent,A=s.createLinearGradient(0,0,6,0);A.addColorStop(0,Rt(m,l?.18:.22)),A.addColorStop(1,Rt(m,0)),s.fillStyle=A,s.fillRect(0,0,6,f);let p=r==="done"?i.success:"#5A96FF",y=s.createLinearGradient(d,0,d-6,0);y.addColorStop(0,Rt(p,l?.15:.2)),y.addColorStop(1,Rt(p,0)),s.fillStyle=y,s.fillRect(d-6,0,6,f);let k=s.createLinearGradient(0,0,d*.75,f);k.addColorStop(0,l?"rgba(255, 255, 255, 0.95)":"rgba(255, 255, 255, 0.38)"),k.addColorStop(.35,l?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.12)"),k.addColorStop(.6,"rgba(255, 255, 255, 0.02)"),k.addColorStop(1,r==="pending"?l?"rgba(0, 0, 0, 0.12)":"rgba(255, 255, 255, 0.16)":Rt(g,.82)),s.strokeStyle=k,s.lineWidth=1.5,_r(s,.75,.75,d-1.5,f-1.5,t-.75),s.stroke(),o>.005&&(s.fillStyle=Rt(i.bg,Math.min(.45,o)),_r(s,0,0,d,f,t),s.fill())}}/>
    </Dn>}function Uc(e){let[,n]=Oi(0),t=Math.max(0,e-Date.now()),r=Math.ceil(t/1e3);return qs(()=>{if(!r)return;let o=setTimeout(()=>n(i=>i+1),t-(r-1)*1e3);return()=>clearTimeout(o)},[e,r,t]),Ua(r)}function Yc({deadlineMs:e,palette:n,onTap:t}){let r=n.brightness==="light";return<$r action={t}buttonStyle="plain">
      <Pr spacing={4}padding={{horizontal:11}}frame={{height:30}}background={r?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.18)"}clipShape={{type:"capsule",style:"continuous"}}>
        <Vs systemName="timer"font={13}fontWeight="semibold"foregroundStyle={n.accent}/>
        <Ot font={14}fontWeight="heavy"foregroundStyle={n.accent}monospacedDigit={!0}lineLimit={1}>
          {Uc(e)}
        </Ot>
      </Pr>
    </$r>}function Oc(e,n,t,r,o,i){let a=r.brightness==="light",l=n.segs.length;for(let g=0;g<l;g++){let s=n.segs[g],c=t[g];if(!c)continue;let d=Math.min(4,s.height/2);if(c.status==="done")e.fillStyle=r.success,_r(e,s.x,s.y,s.width,s.height,d),e.fill();else if(c.isRestingHere){e.fillStyle=a?"rgba(216, 111, 50, 0.24)":"rgba(232, 121, 58, 0.26)",_r(e,s.x,s.y,s.width,s.height,d),e.fill();let f=Math.max(2,s.width*Math.max(0,Math.min(1,o)));e.fillStyle=r.accent,_r(e,s.x,s.y,f,s.height,d),e.fill()}else c.status==="expected"?(e.fillStyle=Rt(r.accent,i),_r(e,s.x,s.y,s.width,s.height,d),e.fill()):(e.fillStyle=a?"rgba(0, 0, 0, 0.09)":"rgba(255, 255, 255, 0.12)",_r(e,s.x,s.y,s.width,s.height,d),e.fill())}}function Oo(e,n=1e3){let[,t]=Oi(0);qs(()=>{if(!e)return;let r=setInterval(()=>t(o=>o+1),n);return()=>clearInterval(r)},[e,n])}var Xc=100;function Ya({deadlineMs:e,plannedSeconds:n}){return Math.max(0,Math.min(1,(e-Date.now())/(n*1e3)))}function Jc({items:e,setsPerExercise:n,exerciseLabels:t,activeExerciseIndex:r,viewedFlatIndex:o,restTimer:i,trackWidth:a,locale:l,palette:g,reduceMotion:s,onScrubPreview:c,onScrubEnd:d}){let[f,m]=Oi(!1),[A,p]=Oi(o),y=Sp(o);Oo(!!i&&s,Xc);let k=e.length;if(k===0)return null;f||(y.current=o);let T=Math.max(120,a),S=Rc(T,n),v=f?A:Math.max(0,Math.min(k-1,o)),B=Math.max(0,Math.min(k-1,Math.round(v))),C=S.xFor(v),E=f?76:34,x=f?44:22,b=e[B],h=b?.status==="done"?g.success:b?.status==="expected"||b?.isRestingHere?g.accent:g.subtle,w=g.brightness==="light",D=168,R=Math.max(D/2,Math.min(T-D/2,C));return<Ap spacing={0}padding={{horizontal:18,top:4}}frame={{maxWidth:"infinity"}}>
      {}
      <Pr spacing={4}padding={{horizontal:6,bottom:4}}frame={{maxWidth:"infinity",height:18}}opacity={f?.15:1}>
        {n.length>3?<Pr spacing={8}frame={{maxWidth:"infinity"}}>
            <Ot font={11}fontWeight="bold"foregroundStyle={g.fg}lineLimit={1}>
              {t[r]??""}
            </Ot>
            <Ao/>
            <Ot font={11}fontWeight="bold"foregroundStyle={g.subtle}monospacedDigit={!0}>
              {`${r+1} / ${n.length}`}
            </Ot>
          </Pr>:n.map((M,W)=><Ot key={`lbl-${W}`}font={10}fontWeight="bold"foregroundStyle={W===r?g.fg:g.subtle}lineLimit={1}frame={{maxWidth:"infinity",alignment:"leading"}}>
              {t[W]??""}
            </Ot>)}
      </Pr>

      {}
      <Dn alignment="topLeading"frame={{width:T,height:48,alignment:"topLeading"}}background="rgba(0, 0, 0, 0.001)"contentShape={{type:"rect",cornerRadius:16}}highPriorityGesture={_m({minDistance:0,coordinateSpace:"local"}).onChanged(M=>{let W=S.clampX(M.location.x),Q=S.posFor(W),X=Math.max(0,Math.min(k-1,Math.round(Q)));f||m(!0),p(Q),c(Q),X!==y.current&&(y.current=X,HapticFeedback.selection())}).onEnded(M=>{let W=S.clampX(M.location.x),Q=Math.max(0,Math.min(k-1,Math.round(S.posFor(W))));m(!1),p(Q),y.current=Q,d?.(Q)})}>
        {}
        <Dn frame={{width:T,height:26}}background={g.controlOverlay}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Or cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:g.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}offset={{x:0,y:10}}allowsHitTesting={!1}>
          {i&&!s?<Ks opaque={!1}allowsHitTesting={!1}frame={{width:T,height:26}}draw={(M,W,Q)=>{let X=.45+.55*(.5+.5*Math.sin(Q*4.188));Oc(M,S,e,g,1-Ya(i),X)}}/>:<Hi opaque={!1}allowsHitTesting={!1}frame={{width:T,height:26}}draw={M=>{Oc(M,S,e,g,i?1-Ya(i):0,1)}}/>}
        </Dn>

        {}
        <Dn frame={{width:E,height:x}}background={f?w?"rgba(255, 255, 255, 0.56)":"rgba(43, 43, 57, 0.56)":w?"rgba(255, 255, 255, 0.96)":"rgba(43, 43, 57, 0.92)"}clipShape={{type:"capsule",style:"continuous"}}overlay={<Or cornerRadius={999}fill="clear"stroke={{shapeStyle:f?w?"rgba(255, 255, 255, 0.92)":"rgba(255, 255, 255, 0.36)":w?"rgba(0, 0, 0, 0.10)":"rgba(255, 255, 255, 0.24)",strokeStyle:{lineWidth:f?1.5:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.18)",radius:f?12:6,y:f?6:2}}offset={{x:C-E/2,y:23-x/2}}allowsHitTesting={!1}>
          <Zm fill={h}frame={{width:f?8:6,height:f?8:6}}opacity={f?.55:1}/>
        </Dn>

        {}
        {f&&b?<Pr frame={{width:D}}offset={{x:R-D/2,y:-22}}allowsHitTesting={!1}>
            <Ao/>
            <Ot font={12}fontWeight="heavy"foregroundStyle={g.bg}padding={{horizontal:10,vertical:5}}background={g.fg}clipShape={{type:"rect",cornerRadius:10,style:"continuous"}}shadow={{color:"rgba(0, 0, 0, 0.20)",radius:10,y:4}}lineLimit={1}fixedSize={!0}>
              {u(l,"workoutScrubberTip",{exercise:b.exerciseName,set:b.setIndex})}
            </Ot>
            <Ao/>
          </Pr>:null}
      </Dn>
    </Ap>}function Wc(e,{width:n,height:t},r,o,i){if(r<=.001||n<=0||t<=0)return;e.fillStyle="#FFFFFF";let a=t*(1-r)-9;if(i||r>=.999){let s=r>=.999?0:Math.max(0,a);e.fillRect(0,s,n,t-s);return}let l=o/2.6%1,g=s=>a+4.5*Math.sin((s/90+l)*2*Math.PI);e.beginPath(),e.moveTo(0,t);for(let s=0;s<n;s+=3)e.lineTo(s,g(s));e.lineTo(n,g(n)),e.lineTo(n,t),e.closePath(),e.fill()}function Gc({restTimer:e,cardWidth:n,cardHeight:t,palette:r,reduceMotion:o,blurredCardContent:i}){Oo(o,Xc);let a=r.brightness==="light",l={width:n,height:t},g=o?<Hi opaque={!1}frame={l}draw={(s,c)=>Wc(s,c,Ya(e),0,!0)}/>:<Ks opaque={!1}frame={l}draw={(s,c,d)=>Wc(s,c,Ya(e),d,!1)}/>;return<Dn frame={l}allowsHitTesting={!1}mask={g}>
      <Dn frame={l}blur={{radius:9,opaque:!1}}saturation={a?1.2:1.35}>
        <Hc fill={a?"#FAEFE6":"#292832"}frame={l}/>
        {i}
      </Dn>
      <Hc fill={a?"rgba(255, 255, 255, 0.502)":"rgba(36, 36, 49, 0.322)"}frame={l}/>
    </Dn>}function Vc({deadlineMs:e,locale:n,palette:t,onAdjust:r,onSkip:o}){let i=t.brightness==="light",a=i?"rgba(255, 255, 255, 0.72)":"rgba(255, 255, 255, 0.10)",l=i?t.border:"rgba(255, 255, 255, 0.22)";return<Pr spacing={6}padding={{leading:16,trailing:10,top:10,bottom:10}}frame={{maxWidth:"infinity"}}background={<Ft palette={t}radius={22}/>}>
      <Ot font={34}fontWeight="heavy"fontWidth="condensed"foregroundStyle={t.fg}monospacedDigit={!0}lineLimit={1}fixedSize={!0}>
        {Uc(e)}
      </Ot>
      <Ao/>

      <$r action={()=>{HapticFeedback.selection(),r(-15)}}buttonStyle="plain">
        <Dn frame={{width:44,height:38}}background={a}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Or cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <Ot font={13}fontWeight="heavy"foregroundStyle={t.fg}monospacedDigit={!0}>
            −15
          </Ot>
        </Dn>
      </$r>

      <$r action={()=>{HapticFeedback.selection(),r(15)}}buttonStyle="plain">
        <Dn frame={{width:44,height:38}}background={a}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}overlay={<Or cornerRadius={13}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
          <Ot font={13}fontWeight="heavy"foregroundStyle={t.fg}monospacedDigit={!0}>
            +15
          </Ot>
        </Dn>
      </$r>

      <$r action={()=>{HapticFeedback.lightImpact(),o()}}buttonStyle="plain">
        <Dn frame={{width:54,height:38}}background={t.fg}clipShape={{type:"rect",cornerRadius:13,style:"continuous"}}>
          <Ot font={13}fontWeight="heavy"foregroundStyle={t.bg}lineLimit={1}>
            {u(n,"workoutRestSkipShort")}
          </Ot>
        </Dn>
      </$r>
    </Pr>}function Kc({startMs:e}){let[n,t]=Oi(null);return qs(()=>{let r=setTimeout(()=>t(e),Math.max(0,e+1e3-Date.now()));return()=>clearTimeout(r)},[e]),n===e?null:<Ks opaque={!1}allowsHitTesting={!1}frame={{maxWidth:"infinity",maxHeight:"infinity"}}draw={(r,o)=>{let i=Date.now()-e,a=Math.max(0,Math.min(1,i/1e3));if(a>=1)return;let l=1-Math.pow(1-a,2),g=-o.width*.7+o.width*2*l,s=o.width*.45;r.save(),r.translate(g+s*.5,o.height*.5),r.rotate(Math.atan(.3249));let c=r.createLinearGradient(-s*.5,0,s*.5,0);c.addColorStop(0,"rgba(255, 255, 255, 0)"),c.addColorStop(.5,"rgba(255, 255, 255, 0.65)"),c.addColorStop(1,"rgba(255, 255, 255, 0)"),r.fillStyle=c,r.fillRect(-s*.5,-o.height*.7,s,o.height*1.4),r.restore()}}/>}function Xa({label:e,unit:n,value:t,editable:r=!0,decimal:o=!1,palette:i,onChange:a,onStep:l}){let g=i.brightness==="light",s=g?"rgba(255, 255, 255, 0.92)":"rgba(255, 255, 255, 0.10)",c=g?i.border:"rgba(255, 255, 255, 0.22)";return<Pr spacing={8}frame={{maxWidth:"infinity"}}>
      <Ot font={12}fontWeight="heavy"foregroundStyle={i.muted}lineLimit={1}frame={{width:34,alignment:"leading"}}>
        {e}
      </Ot>

      <$r action={()=>{r&&(HapticFeedback.selection(),l(-1))}}disabled={!r}buttonStyle="plain">
        <Dn frame={{width:46,height:46}}background={s}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Or cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:c,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.08)",radius:6,y:3}}>
          <Ot font={22}fontWeight="bold"foregroundStyle={i.fg}>
            −
          </Ot>
        </Dn>
      </$r>

      <Dn frame={{minWidth:96,maxWidth:"infinity",height:48}}>
        {r?<$m title={e}prompt="—"value={t}onChanged={a}keyboardType={o?"decimalPad":"numberPad"}font={36}fontWeight="heavy"fontWidth="condensed"minScaleFactor={.65}lineLimit={1}multilineTextAlignment="center"foregroundStyle={i.fg}monospacedDigit={!0}frame={{minWidth:96,maxWidth:"infinity",height:48}}/>:<Ot font={36}fontWeight="heavy"fontWidth="condensed"minScaleFactor={.65}lineLimit={1}foregroundStyle={t?i.fg:i.subtle}monospacedDigit={!0}>
            {t||"—"}
          </Ot>}
      </Dn>

      <$r action={()=>{r&&(HapticFeedback.selection(),l(1))}}disabled={!r}buttonStyle="plain">
        <Dn frame={{width:46,height:46}}background={s}clipShape={{type:"rect",cornerRadius:16,style:"continuous"}}overlay={<Or cornerRadius={16}style="continuous"fill="clear"stroke={{shapeStyle:c,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.08)",radius:6,y:3}}>
          <Ot font={22}fontWeight="bold"foregroundStyle={i.fg}>
            +
          </Ot>
        </Dn>
      </$r>

      <Ot font={13}fontWeight="semibold"foregroundStyle={i.muted}lineLimit={1}frame={{width:28,alignment:"leading"}}>
        {n}
      </Ot>
    </Pr>}function Zc({noteText:e,emptyLabel:n,palette:t,onTap:r}){let o=t.brightness==="light",i=e.trim().length>0,a=o?i?"rgba(255, 255, 255, 0.62)":"rgba(255, 255, 255, 0.42)":i?"rgba(255, 255, 255, 0.09)":"rgba(255, 255, 255, 0.05)",l=o?"rgba(0, 0, 0, 0.06)":"rgba(255, 255, 255, 0.14)";return<Pr spacing={7}padding={{horizontal:11,vertical:9}}frame={{maxWidth:"infinity",alignment:"leading"}}background={a}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Or cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:l,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}onTapGesture={r}>
      <Vs systemName={i?"note.text":"square.and.pencil"}font={14}foregroundStyle={i?t.accent:t.muted}/>
      <Ot font={12.5}fontWeight={i?"semibold":"medium"}lineLimit={1}foregroundStyle={i?t.fg:t.muted}frame={{maxWidth:"infinity",alignment:"leading"}}>
        {i?e.trim():n}
      </Ot>
      <Vs systemName="chevron.right"font={12}foregroundStyle={t.subtle}/>
    </Pr>}function Wo({label:e,tone:n,enabled:t,palette:r,onPressed:o}){let i=n==="accent",a=i?r.accent:r.surface,l=i?"#FFFFFF":r.fg,g=i?r.accentPressed:r.border;return<$r action={o}disabled={!t}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
      <Pr frame={{maxWidth:"infinity",height:58}}background={a}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={i?void 0:<Or cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:g,radius:0,y:5}}opacity={t?1:.65}>
        <Ao/>
        <Ot font={17}fontWeight="heavy"foregroundStyle={l}lineLimit={1}>
          {e}
        </Ot>
        <Ao/>
      </Pr>
    </$r>}function Zs(e){let n=[];for(let t=0;t<e.length;t++){let r=Zt(e[t].recordMode,e[t].targetSets);for(let o=1;o<=r;o++)n.push({exerciseIndex:t,setIndex:o})}return n}function Wi(e,n,t){let r=e.findIndex(o=>o.exerciseIndex===n&&o.setIndex===t);return r===-1?0:r}function Fi(e,n,t){let r=e[t];return r?n.some(o=>o.actionIndex===r.exerciseIndex&&o.setIndex===r.setIndex):!1}function Fo(e,n,t){let r=e.length;if(r===0)return null;for(let o=1;o<=r;o++){let i=(t+o+r)%r;if(!Fi(e,n,i))return i}return null}function $c(e,n,t,r){return e.length===0?null:r!=null&&r>=0&&r<e.length?r:t!=null&&t>=0&&t<e.length&&!Fi(e,n,t)?t:Fo(e,n,-1)}function eu(e,n,t,r){return Fi(e,n,t)?"done":t===r?"expected":"pending"}var kp=.85,_c=400;function tu(e,n){let t=Math.max(1,n*kp);return-e/t}function nu(e,n,t,r,o){if(o<=1)return 0;let i=o-1,a=e+tu(n,r),l=Math.round(a);return t<-_c&&l<=e?l=e+1:t>_c&&l>=e&&(l=e-1),Math.max(0,Math.min(i,l))}function ru(e,n,t,r){let o=e+tu(n,t),i=Math.max(0,Math.min(r-1,o));return i+(o-i)*.3}function ou(e,n,t=!1){let r=Math.max(0,Math.min(n-1,Math.floor(e))),o=t?Math.max(0,Math.floor(e-1.35)+1):r,i=[];for(let a=Math.min(n-1,r+4);a>=o;a--){let l=a-e;if(l>=3.8)continue;let g=Math.max(0,Math.min(1,1-(l-.12)/.75));i.push({index:a,d:l,contentOpacity:g})}return i}function iu(e,n=360,t=410){if(Math.abs(e)<5e-4)return{offsetX:0,offsetY:0,scale:1,rotateZDeg:0,rotateYDeg:0,opacity:1,dim:0};if(e<0){let s=-e;return{offsetX:-s*n*1.15,offsetY:s*28,scale:1,rotateZDeg:-s*15,rotateYDeg:s*24,opacity:s>1?Math.max(0,Math.min(1,1-(s-1)*1.2)):1,dim:0}}let r=Math.max(.76,1-e*.06),o=1200/(1200+e*30),i=r*o,a=-(e*15)-(1-i)*t/2,l=e>2.8?Math.max(0,Math.min(1,3.8-e)):1,g=Math.min(e*.14,.42);return{offsetX:0,offsetY:a,scale:i,rotateZDeg:0,rotateYDeg:0,opacity:l,dim:g}}var _s=30,Pp=[0,60,90,120,180];function au(e){return e.brightness==="light"?"rgba(0, 0, 0, 0.28)":"rgba(0, 0, 0, 0.56)"}function Ja({title:e,palette:n,onClose:t,children:r}){return<Ar alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={au(n)}onTapGesture={t}>
      <Ct alignment="leading"spacing={14}padding={{horizontal:20,top:16,bottom:26}}frame={{maxWidth:460,alignment:"leading"}}background={n.elevated}clipShape={{type:"rect",cornerRadius:28,style:"continuous"}}overlay={<Qn cornerRadius={28}style="continuous"fill="clear"stroke={{shapeStyle:n.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0, 0, 0, 0.25)",radius:24,y:-4}}onTapGesture={()=>{}}>
        <Tn frame={{maxWidth:"infinity"}}>
          <Yt/>
          <Qn cornerRadius={999}fill={n.border}frame={{width:38,height:4}}/>
          <Yt/>
        </Tn>
        <He font={18}fontWeight="heavy"foregroundStyle={n.fg}>
          {e}
        </He>
        {r}
      </Ct>
    </Ar>}function Dp({controller:e,palette:n}){return Oo(!e.finished),<He font={15}fontWeight="semibold"foregroundStyle={n.muted}monospacedDigit={!0}padding={{leading:6,trailing:e.finished?8:2}}>
      {ji(e.elapsedSeconds)}
    </He>}function Au({controller:e,exercises:n,locale:t,palette:r,reduceMotion:o,onMinimize:i,onFinished:a}){let[,l]=Sr(0),[g,s]=Sr(null),[c,d]=Sr(null),[f,m]=Sr(null),[A,p]=Sr(e.session?.mood??null),[y,k]=Sr(e.session?.note??""),[T,S]=Sr(!1),[v,B]=Sr(null),C=Da(o),E=e.restTimer.active&&!e.finished?e.restTimer.deadlineMs:null;if(Cp(()=>{if(E==null)return;let O;function _(Re){if(!e.restTimer.active||e.restTimer.deadlineMs!==Re)return;let Pe=Re-Date.now();if(Pe>0){O=setTimeout(()=>_(Re),Pe);return}e.tickRest(),l($=>$+1)}return _(E),()=>clearTimeout(O)},[e,E]),!e.session)return<Ct spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
        <He foregroundStyle={r.muted}>{u(t,"workoutNoActions")}</He>
        <Fn title={u(t,"commonCancel")}action={i}buttonStyle="bordered"/>
      </Ct>;if(g!=null){let O=e.actions[g];return<Sa title={u(t,"workoutReplaceExercise")}exercises={n}locale={t}palette={r}onCancel={()=>s(null)}onPick={_=>{let Re=$e(O?.recordMode);d({actionIndex:g,exercise:_,recordMode:Re,setsText:String(Zt(Re,O?.targetSets)),repsText:O?.targetReps!=null?String(O.targetReps):"10",weightText:O?.targetWeight!=null?String(O.targetWeight):"",durationText:O?.targetDurationSeconds!=null?String(O.targetDurationSeconds):"",restText:O?.restSeconds!=null?String(O.restSeconds):"",noteText:O?.note??""}),s(null)}}/>}let x=e.getCardViewModels(),b=e.flatIndex,h=x[b]??null,w=e.getSummaryCounts(),D=E!=null&&E>Date.now(),R=e.restTimer.targetFlat,M=e.actions.map(O=>Zt(O.recordMode,O.targetSets)),W=e.actions.map(O=>Ln(O.exerciseName,t)),Q=x.map(O=>({flatIndex:O.flatIndex,exerciseIndex:O.exerciseIndex,setIndex:O.setIndex,exerciseName:W[O.exerciseIndex],status:O.status,isRestingHere:!!(D&&R===O.flatIndex)})),X=e.finished?"done":h?.status??"pending",I=X==="done"?r.success:X==="expected"?r.accent:r.subtle,J=e.finished?Math.max(1,x.length):h?.setIndex??1,V=e.session.dayNameSnapshot||u(t,"homeInProgress"),ee=e.logs.length>0;async function L(){h&&await e.saveNote(h.exerciseIndex,h.setIndex)&&m(null),l(O=>O+1)}async function Z(){if(!h||e.saving)return;if(!(await e.submitSet(h.exerciseIndex,h.setIndex)).ok){l(_=>_+1);return}HapticFeedback.lightImpact(),l(_=>_+1)}async function U(O=!1){if(!T){S(!0),B(null);try{await e.finishWorkout({note:y.trim(),mood:A})&&await a({openPoster:O})}catch(_){B(_ instanceof Error?_.message:String(_))}finally{S(!1)}}}function Ie(O,_,Re){let Pe=parseFloat(O),$=Number.isFinite(Pe)?Math.max(0,Pe+_):Math.max(0,_);return String(Re?Math.round($):Math.round($*10)/10)}function K(O,_,Re,Pe){return<Ct alignment="leading"spacing={0}padding={{top:22,horizontal:22,bottom:18}}frame={{width:_,height:Re,alignment:"topLeading"}}>
        {}
        <Tn spacing={8}frame={{maxWidth:"infinity"}}>
          <Fn action={()=>{Pe&&s(O.exerciseIndex)}}disabled={!Pe}buttonStyle="plain"frame={{maxWidth:"infinity",alignment:"leading"}}>
            <He font={28}fontWeight="heavy"foregroundStyle={r.fg}lineLimit={1}minScaleFactor={.7}>
              {Ln(O.action.exerciseName,t)}
            </He>
          </Fn>

          <Fn action={()=>{Pe&&(HapticFeedback.selection(),m({kind:"menu"}))}}disabled={!Pe}buttonStyle="plain">
            <Ar frame={{width:32,height:32}}>
              <Qo systemName="ellipsis"font={20}foregroundStyle={r.muted}/>
            </Ar>
          </Fn>
        </Tn>

        {}
        <Tn alignment="bottom"spacing={8}padding={{top:10,bottom:22}}>
          <He font={62}fontWeight="heavy"fontWidth="condensed"fixedSize={!0}lineLimit={1}foregroundStyle={r.fg}monospacedDigit={!0}>
            {String(O.setIndex)}
          </He>
          <He font={18}fontWeight="bold"foregroundStyle={r.muted}padding={{bottom:8}}monospacedDigit={!0}>
            {u(t,"workoutSetOfTotal",{total:O.targetSets})}
          </He>
        </Tn>

        {}
        <Ct spacing={16}frame={{maxWidth:"infinity"}}>
          <Xa label={u(t,"workoutWeight")}unit={u(t,"workoutUnitKg")}value={O.inputs.weightText}editable={Pe}decimal={!0}palette={r}onChange={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{weightText:$}),l(Ge=>Ge+1)}}onStep={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{weightText:Ie(O.inputs.weightText,$*2.5,!1)}),l(Ge=>Ge+1)}}/>

          {O.isFreeRecord?<Xa label={u(t,"workoutElapsed")}unit={u(t,"workoutUnitSeconds")}value={O.inputs.durationText}editable={Pe}decimal={!1}palette={r}onChange={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{durationText:$}),l(Ge=>Ge+1)}}onStep={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{durationText:Ie(O.inputs.durationText,$*15,!0)}),l(Ge=>Ge+1)}}/>:<Xa label={u(t,"homeReps")}unit={u(t,"workoutUnitReps")}value={O.inputs.repsText}editable={Pe}decimal={!1}palette={r}onChange={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{repsText:$}),l(Ge=>Ge+1)}}onStep={$=>{e.updateDraft(O.exerciseIndex,O.setIndex,{repsText:Ie(O.inputs.repsText,$*1,!0)}),l(Ge=>Ge+1)}}/>}
        </Ct>

        <Yt/>

        {}
        <Zc noteText={O.inputs.noteText}emptyLabel={u(t,"workoutAddNote")}palette={r}onTap={Pe?()=>{HapticFeedback.selection(),m({kind:"note"})}:void 0}/>

        {Pe&&e.lastError?<He font={12}foregroundStyle={r.danger}padding={{top:6}}>
            {e.lastError}
          </He>:null}
      </Ct>}let Xt=h?.isDone?"edit":"accent",Un=e.saving?u(t,"homeSaving"):h?.isDone?u(t,"workoutUpdateSetAction",{set:h.setIndex}):h?.isFreeRecord?u(t,"workoutCompleteFreeRecord"):h?u(t,"workoutCompleteSetAction",{set:h.setIndex}):"",Bn=!!(D&&R!=null&&R!==b);return<Ep frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
      {O=>{let _=O.size.width,Re=O.size.height,Pe=Math.max(1,Math.min(_,440)-44),$=Math.max(360,Math.min(420,Re-220)),Ge=Math.max(1,_-36),Kt=118+(Re-48-70-82)/2,zr=Math.max(0,Math.min(_-40,G.workoutMaxWidth)),vr=(_-zr)/2,Uo=Math.max(0,zr-44),bo=new Map;function te(Se){let Pt=bo.get(Se);if(Pt)return Pt;let Yn=K(x[Se],Pe,$,!1);return bo.set(Se,Yn),Yn}return<Bp render={vo}/>;function vo({dragX:Se,setDragX:Pt,scrubPos:Yn,setScrubPos:Br}){let q=Yn??ru(b,Se,Pe,x.length),Me=(b-q)*70,ze=Math.max(0,Math.min(x.length-1,Math.round(q))),Ve=Se===0&&Yn==null,St=!e.saving;return<Ar alignment="topLeading"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}>
            {}
            <Ar frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={r.bg}ignoresSafeArea={{regions:"container",edges:"vertical"}}allowsHitTesting={!1}>
              <Fc setNumber={J}status={X}statusColor={I}cardCenterY={Kt+O.safeAreaInsets.top}parallaxDx={Me}palette={r}/>
            </Ar>

            {}
            <Ct alignment="leading"spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
              {}
              <Tn spacing={6}padding={{horizontal:14}}frame={{maxWidth:"infinity",height:48}}>
                <Fn action={()=>{HapticFeedback.selection(),i()}}buttonStyle="plain">
                  <Ar frame={{width:38,height:38}}>
                    <Qo systemName="chevron.left"font={19}fontWeight="semibold"foregroundStyle={r.fg}/>
                  </Ar>
                </Fn>

                <He font={G.workoutTitleFontSize}fontWeight="semibold"foregroundStyle={r.fg}lineLimit={1}frame={{maxWidth:"infinity",alignment:"leading"}}>
                  {e.finished?u(t,"workoutSummary"):V}
                </He>

                {Bn&&R!=null?<Yc deadlineMs={e.restTimer.deadlineMs}palette={r}onTap={()=>{HapticFeedback.selection(),e.jumpToFlat(R),l(N=>N+1)}}/>:null}

                <Dp controller={e}palette={r}/>

                {e.finished?null:<Fn action={()=>{HapticFeedback.selection(),m({kind:"earlyFinish"})}}buttonStyle="plain">
                    <Ar frame={{width:38,height:38}}>
                      <Qo systemName="xmark"font={19}fontWeight="semibold"foregroundStyle={r.fg}/>
                    </Ar>
                  </Fn>}
              </Tn>

              {}
              {e.finished?<Bt palette={r}>
                  <Tn frame={{maxWidth:"infinity"}}padding={{top:20,bottom:32}}>
                    <Yt/>
                    <Ct alignment="leading"spacing={0}padding={22}frame={{width:zr,alignment:"leading"}}background={<Ft palette={r}radius={_s}/>}overlay={<Qn cornerRadius={_s}style="continuous"fill="clear"stroke={{shapeStyle:r.success,strokeStyle:{lineWidth:1.5}}}allowsHitTesting={!1}/>}>
                      <He font={26}fontWeight="heavy"foregroundStyle={r.fg}>
                        {u(t,"workoutComplete")}
                      </He>
                      <He font={14}foregroundStyle={r.muted}padding={{top:8,bottom:16}}>
                        {u(t,"workoutCompletedMixedSummary",{exercises:e.actions.length,sets:w.doneStandardSets,freeRecords:w.doneFreeRecords})}
                      </He>

                      <Ei value={A}onChanged={p}onBurst={(N,we)=>C.trigger(N,we,240)}barWidth={Uo}horizontalOffset={vr+22}palette={r}locale={t}reduceMotion={o}/>

                      <Ct padding={{top:12}}frame={{maxWidth:"infinity"}}>
                        <Dr title={u(t,"workoutTrainingNote")}prompt={u(t,"workoutPostNoteHint")}value={y}onChanged={k}font={14}foregroundStyle={r.fg}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Qn cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                      </Ct>

                      {v||e.lastError?<He font={13}foregroundStyle={r.danger}padding={{top:8}}>
                          {v||e.lastError}
                        </He>:null}

                      <Ct spacing={10}padding={{top:18}}frame={{maxWidth:"infinity"}}>
                        {ee?<Fn action={async()=>{B(null),await e.undoLastFromCompletion(),l(N=>N+1)}}disabled={e.saving}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                            <Tn frame={{maxWidth:"infinity",height:48}}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Qn cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                              <Yt/>
                              <He font={15}fontWeight="bold"foregroundStyle={r.danger}>
                                {u(t,"workoutUndoLastReturnLog")}
                              </He>
                              <Yt/>
                            </Tn>
                          </Fn>:null}

                        <Wo label={T?u(t,"homeSaving"):u(t,"workoutFinishSave")}tone="accent"enabled={!T}palette={r}onPressed={()=>{U(!1)}}/>

                        <Fn action={()=>{U(!0)}}disabled={T}buttonStyle="plain"frame={{maxWidth:"infinity"}}>
                          <Tn spacing={6}frame={{height:40}}>
                            <Yt/>
                            <Qo systemName="square.and.arrow.up"font={15}foregroundStyle={r.accent}/>
                            <He font={15}fontWeight="bold"foregroundStyle={r.accent}>
                              {u(t,"sharePosterCreate")}
                            </He>
                            <Yt/>
                          </Tn>
                        </Fn>
                      </Ct>
                    </Ct>
                    <Yt/>
                  </Tn>
                </Bt>:<Ct spacing={0}frame={{maxWidth:"infinity",maxHeight:"infinity"}}>
                  {}
                  <Ct spacing={0}allowsHitTesting={St}>
                  <Jc items={Q}setsPerExercise={M}exerciseLabels={W}activeExerciseIndex={x[ze]?.exerciseIndex??0}viewedFlatIndex={q}restTimer={D?e.restTimer:null}trackWidth={Ge}locale={t}palette={r}reduceMotion={o}onScrubPreview={N=>Br(N)}onScrubEnd={N=>{Br(null),N!==b&&(e.jumpToFlat(N),l(we=>we+1))}}/>
                  </Ct>

                  {}
                  <Yt/>
                  {h?<Ar alignment="top"padding={{top:52}}frame={{maxWidth:"infinity",height:$+76}}background="rgba(0, 0, 0, 0.001)"contentShape={{type:"rect",cornerRadius:0}}allowsHitTesting={St}simultaneousGesture={Tp({minDistance:10,coordinateSpace:"global"}).onChanged(N=>{let we=Math.round(N.translation.width),Ne=N.translation.height;Se===0&&Math.abs(Ne)>Math.abs(we)||we!==Se&&Pt(we)}).onEnded(N=>{if(Se===0&&Math.abs(N.translation.height)>Math.abs(N.translation.width))return;let we=nu(b,N.translation.width,N.velocity?.width??0,Pe,x.length);Pt(0),we!==b&&(HapticFeedback.selection(),e.jumpToFlat(we),l(Ne=>Ne+1))})}>
                      {ou(q,x.length,!Ve).map(({index:N,d:we,contentOpacity:Ne})=>{let Dt=x[N],qt=iu(we,Pe,$),Wt=St&&Ve&&N===b,Mn=o?null:Bc(e.restTimer,N,Date.now()),Xn=D&&R===N;return<Ar key={`set-${Dt.exerciseIndex}-${Dt.setIndex}`}offset={{x:qt.offsetX,y:qt.offsetY}}scaleEffect={qt.scale}rotationEffect={o?0:qt.rotateZDeg}opacity={qt.opacity}allowsHitTesting={Wt}animation={Ve&&!o?{animation:Animation.spring({response:.32,dampingFraction:.78}),value:q}:void 0}>
                            <Qc width={Pe}height={$}radius={_s}status={Dt.status}dimAlpha={qt.dim}palette={r}>
                              {Ne>0?<Ar frame={{width:Pe,height:$}}opacity={Ne}>
                                {}
                                {Wt?K(Dt,Pe,$,!0):te(N)}

                                {}
                                {Xn?<Gc restTimer={e.restTimer}cardWidth={Pe}cardHeight={$}palette={r}reduceMotion={o}blurredCardContent={K(Dt,Pe,$,!1)}/>:null}

                                {}
                                {Xn?<Ct padding={{horizontal:14,bottom:14}}frame={{width:Pe,height:$}}>
                                    <Yt/>
                                    <Vc deadlineMs={e.restTimer.deadlineMs}locale={t}palette={r}onAdjust={Yo=>{e.adjustRest(Yo),l(rs=>rs+1)}}onSkip={async()=>{await e.skipRest(),l(Yo=>Yo+1)}}/>
                                  </Ct>:null}

                                {}
                                {Mn!=null?<Kc startMs={Mn}/>:null}
                              </Ar>:void 0}
                            </Qc>
                          </Ar>})}
                    </Ar>:null}
                  <Yt/>

                  {}
                  {h?<Ct padding={{horizontal:16,top:8,bottom:16}}frame={{maxWidth:"infinity"}}>
                      <Wo label={Un}tone={Xt}enabled={!e.saving}palette={r}onPressed={()=>{Z()}}/>
                    </Ct>:null}
                </Ct>}
            </Ct>

            {}
            {f?.kind==="menu"&&h?<Ja title={Ln(h.action.exerciseName,t)}palette={r}onClose={()=>m(null)}>
                <Ct spacing={4}frame={{maxWidth:"infinity"}}>
                  <Tn spacing={12}padding={{vertical:12}}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>{m(null),s(h.exerciseIndex)}}>
                    <Qo systemName="arrow.left.arrow.right"font={18}foregroundStyle={r.fg}/>
                    <He font={16}fontWeight="semibold"foregroundStyle={r.fg}>
                      {u(t,"workoutReplaceExercise")}
                    </He>
                  </Tn>

                  <Tn spacing={12}padding={{vertical:12}}frame={{maxWidth:"infinity",alignment:"leading"}}onTapGesture={()=>m({kind:"rest"})}>
                    <Qo systemName="timer"font={18}foregroundStyle={r.fg}/>
                    <He font={16}fontWeight="semibold"foregroundStyle={r.fg}>
                      {u(t,"workoutEditRest")}
                    </He>
                  </Tn>

                  {h.isDone?<Fn action={async()=>{await e.undoSet(h.exerciseIndex,h.setIndex),m(null),l(N=>N+1)}}buttonStyle="plain"frame={{maxWidth:"infinity"}}padding={{top:8}}>
                      <Tn frame={{maxWidth:"infinity",height:48}}clipShape={{type:"rect",cornerRadius:18,style:"continuous"}}overlay={<Qn cornerRadius={18}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                        <Yt/>
                        <He font={15}fontWeight="bold"foregroundStyle={r.danger}>
                          {h.isFreeRecord?u(t,"workoutUndoFreeRecord"):u(t,"workoutUndoSet")}
                        </He>
                        <Yt/>
                      </Tn>
                    </Fn>:null}
                </Ct>
              </Ja>:null}

            {f?.kind==="note"&&h?<Ja title={u(t,"workoutEditNote")}palette={r}onClose={L}>
                {e.lastError?<He font={13}foregroundStyle={r.danger}>{e.lastError}</He>:null}
                <Dr title={u(t,"workoutNote")}prompt={u(t,"planNoteHint")}value={h.inputs.noteText}onChanged={N=>{e.updateDraft(h.exerciseIndex,h.setIndex,{noteText:N,noteEdited:!0}),l(we=>we+1)}}font={15}foregroundStyle={r.fg}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Qn cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                <Wo label={u(t,"commonDone")}tone="accent"enabled={!e.saving}palette={r}onPressed={L}/>
              </Ja>:null}

            {f?.kind==="rest"&&h?<Ja title={u(t,"workoutEditRest")}palette={r}onClose={()=>m(null)}>
                <Dr title={u(t,"workoutRestSeconds")}prompt="90"value={h.inputs.restText}onChanged={N=>{e.updateDraft(h.exerciseIndex,h.setIndex,{restText:N}),l(we=>we+1)}}keyboardType="numberPad"font={16}fontWeight="bold"monospacedDigit={!0}padding={{horizontal:14,vertical:12}}background={r.panel}clipShape={{type:"rect",cornerRadius:14,style:"continuous"}}overlay={<Qn cornerRadius={14}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                <Tn spacing={8}frame={{maxWidth:"infinity"}}>
                  {Pp.map(N=>{let we=h.inputs.restText.trim()===String(N);return<Fn key={N}action={()=>{HapticFeedback.selection(),e.updateDraft(h.exerciseIndex,h.setIndex,{restText:String(N)}),l(Ne=>Ne+1)}}buttonStyle="plain">
                        <He font={13}fontWeight="bold"foregroundStyle={we?r.accent:r.fg}padding={{horizontal:12,vertical:7}}background={we?r.brightness==="light"?"rgba(216, 111, 50, 0.14)":"rgba(232, 121, 58, 0.18)":r.panel}clipShape={{type:"capsule",style:"continuous"}}overlay={<Qn cornerRadius={999}fill="clear"stroke={{shapeStyle:we?r.accent:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}>
                          {`${N}${u(t,"workoutUnitSeconds")}`}
                        </He>
                      </Fn>})}
                  <Yt/>
                </Tn>
                <Wo label={u(t,"commonDone")}tone="accent"enabled={!0}palette={r}onPressed={()=>m(null)}/>
              </Ja>:null}

            {c?<Ja title={u(t,"workoutReplaceExercise")}palette={r}onClose={()=>{e.saving||d(null)}}>
                <He font={17}fontWeight="heavy"foregroundStyle={r.fg}>
                  {Ln(c.exercise.chineseName||c.exercise.englishName,t)}
                </He>

                <Yr options={[{value:"standard",label:u(t,"planRecordModeStandard")},{value:"free",label:u(t,"planRecordModeFree")}]}selected={c.recordMode}onSelect={N=>d({...c,recordMode:N,setsText:String(Zt(N,void 0))})}/>

                <Tn spacing={10}frame={{maxWidth:"infinity"}}>
                  <Ct alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <He font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {u(t,"homeSets")}
                    </He>
                    <Dr title={u(t,"homeSets")}prompt="3"value={c.setsText}onChanged={N=>d({...c,setsText:N})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </Ct>
                  <Ct alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <He font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {u(t,"homeWeightKg")}
                    </He>
                    <Dr title={u(t,"homeWeightKg")}prompt="0"value={c.weightText}onChanged={N=>d({...c,weightText:N})}keyboardType="decimalPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </Ct>
                </Tn>

                <Tn spacing={10}frame={{maxWidth:"infinity"}}>
                  <Ct alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <He font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {c.recordMode==="free"?u(t,"planDuration"):u(t,"homeReps")}
                    </He>
                    <Dr title={c.recordMode==="free"?u(t,"planDuration"):u(t,"homeReps")}prompt={c.recordMode==="free"?"0":"10"}value={c.recordMode==="free"?c.durationText:c.repsText}onChanged={N=>c.recordMode==="free"?d({...c,durationText:N}):d({...c,repsText:N})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </Ct>
                  <Ct alignment="leading"spacing={4}frame={{maxWidth:"infinity"}}>
                    <He font={12}fontWeight="bold"foregroundStyle={r.muted}>
                      {u(t,"workoutRestSeconds")}
                    </He>
                    <Dr title={u(t,"workoutRestSeconds")}prompt="90"value={c.restText}onChanged={N=>d({...c,restText:N})}keyboardType="numberPad"padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>
                  </Ct>
                </Tn>

                <Dr title={u(t,"workoutNote")}prompt={u(t,"planNoteHint")}value={c.noteText}onChanged={N=>d({...c,noteText:N})}padding={10}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}/>

                {e.lastError?<He font={13}foregroundStyle={r.danger}>
                    {u(t,"planLocalSaveFailed",{error:e.lastError})}
                  </He>:null}
                <Wo label={u(t,"commonDone")}tone="accent"enabled={!e.saving}palette={r}onPressed={async()=>{let N=c,we=Math.max(1,Math.min(20,parseInt(N.setsText.trim(),10)||Zt(N.recordMode,void 0))),Ne=N.repsText.trim()?Math.max(1,Math.min(50,parseInt(N.repsText.trim(),10)||1)):null,Dt=N.weightText.trim()?Math.max(0,Math.min(9999,parseFloat(N.weightText.trim())||0)):null,qt=N.durationText.trim()?Math.max(0,Math.min(86400,parseInt(N.durationText.trim(),10)||0)):null,Wt=N.restText.trim()?Math.max(0,Math.min(3600,parseInt(N.restText.trim(),10)||0)):null;await e.replaceAction(N.actionIndex,{name:N.exercise.chineseName||N.exercise.englishName,id:N.exercise.id,syncId:N.exercise.syncId,recordMode:N.recordMode,targetSets:we,targetReps:N.recordMode==="free"?null:Ne,targetWeight:Dt,targetDurationSeconds:N.recordMode==="free"?qt:null,restSeconds:Wt,note:N.noteText})&&d(null),l(Xn=>Xn+1)}}/>
              </Ja>:null}

            {f?.kind==="earlyFinish"?<Ar frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={au(r)}onTapGesture={()=>m(null)}>
                <Ct alignment="leading"spacing={14}padding={22}frame={{maxWidth:380,alignment:"leading"}}background={r.elevated}clipShape={{type:"rect",cornerRadius:24,style:"continuous"}}overlay={<Qn cornerRadius={24}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}shadow={{color:"rgba(0,0,0,0.24)",radius:24,y:12}}onTapGesture={()=>{}}>
                  <He font={19}fontWeight="heavy"foregroundStyle={r.fg}>
                    {u(t,"workoutEndTitle")}
                  </He>
                  <He font={14}foregroundStyle={r.muted}>
                    {ee?u(t,"workoutEndIncomplete"):u(t,"workoutEndEmpty")}
                  </He>

                  {ee?<Ct alignment="leading"spacing={12}frame={{maxWidth:"infinity"}}>
                      <Ei value={A}onChanged={p}onBurst={(N,we)=>C.trigger(N,we,Re*.45)}barWidth={Math.min(336,_-84)}horizontalOffset={Math.max(20,(_-Math.min(380,_-32))/2+22)}palette={r}locale={t}reduceMotion={o}/>
                      <Dr title={u(t,"workoutPostNote")}prompt={u(t,"workoutPostNoteHint")}value={y}onChanged={k}font={14}foregroundStyle={r.fg}padding={{horizontal:12,vertical:10}}background={r.panel}clipShape={{type:"rect",cornerRadius:12,style:"continuous"}}overlay={<Qn cornerRadius={12}style="continuous"fill="clear"stroke={{shapeStyle:r.border,strokeStyle:{lineWidth:1}}}allowsHitTesting={!1}/>}/>
                    </Ct>:null}

                  <Tn spacing={12}frame={{maxWidth:"infinity"}}padding={{top:4}}>
                    <Yt/>
                    <Fn action={()=>m(null)}buttonStyle="plain">
                      <He font={15}fontWeight="semibold"foregroundStyle={r.muted}padding={{horizontal:12,vertical:8}}>
                        {u(t,"commonCancel")}
                      </He>
                    </Fn>
                    <Fn action={()=>{m(null),U(!1)}}buttonStyle="plain">
                      <He font={15}fontWeight="heavy"foregroundStyle={r.danger}padding={{horizontal:12,vertical:8}}>
                        {u(t,"workoutEnd")}
                      </He>
                    </Fn>
                  </Tn>
                </Ct>
              </Ar>:null}

            {}
            <Ba controller={C}/>
          </Ar>}}}
    </Ep>}function Bp({render:e}){let[n,t]=Sr(0),[r,o]=Sr(null);return e({dragX:n,setDragX:t,scrubPos:r,setScrubPos:o})}var Ip=[`CREATE TABLE IF NOT EXISTS local_routines (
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
  )`],Np=["CREATE INDEX IF NOT EXISTS idx_training_days_routine ON local_training_days (routine_id, week, day)","CREATE INDEX IF NOT EXISTS idx_workout_sessions_started ON local_workout_sessions (started_at)","CREATE INDEX IF NOT EXISTS idx_workout_logs_session ON local_workout_logs (session_id, action_index, set_index)","CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON local_sync_queue (status, id)"],Rp=[`CREATE TABLE IF NOT EXISTS custom_exercises (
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
  )`],Mp=["CREATE INDEX IF NOT EXISTS idx_custom_exercises_sync_id ON custom_exercises (sync_id)","CREATE INDEX IF NOT EXISTS idx_custom_exercise_images_ex ON custom_exercise_images (exercise_id, sort_order)"],$s="lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', abs(random()) % 4 + 1, 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))";async function Lp(e,n){return(await e.fetchAll("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?",[n])).length>0}async function el(e,n,t){return(await e.fetchAll(`PRAGMA table_info(${n})`)).some(o=>o.name===t)}async function Oe(e,n,t,r){await el(e,n,t)||await e.execute(`ALTER TABLE ${n} ADD COLUMN ${t} ${r}`)}async function Su(e){let n=await e.schemaVersion();for(let t of Ip)await e.execute(t);n>0&&await Hp(e);for(let t of Np)await e.execute(t);n<11&&await e.execute("PRAGMA user_version = 11")}async function Hp(e){await Oe(e,"local_slot_entries","target_weight","REAL NULL"),await Oe(e,"local_slot_entries","record_mode","TEXT NOT NULL DEFAULT 'standard'"),await Oe(e,"local_workout_logs","record_mode","TEXT NOT NULL DEFAULT 'standard'"),await Oe(e,"local_workout_logs","actual_weight","REAL NULL"),await Oe(e,"local_workout_logs","actual_reps","INTEGER NULL"),await Oe(e,"local_workout_logs","actual_duration_seconds","INTEGER NULL"),await Oe(e,"local_workout_logs","rest_seconds","INTEGER NULL"),await Oe(e,"local_workout_logs","has_actual_values","INTEGER NOT NULL DEFAULT 0 CHECK (has_actual_values IN (0, 1))"),await Oe(e,"local_workout_sessions","note","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_workout_logs","note","TEXT NOT NULL DEFAULT ''"),await el(e,"local_workout_logs","note_edited")||(await e.execute("ALTER TABLE local_workout_logs ADD COLUMN note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1))"),await e.execute("UPDATE local_workout_logs SET note_edited = 1 WHERE TRIM(note) <> ''")),await Oe(e,"local_workout_sessions","actions_snapshot_json","TEXT NOT NULL DEFAULT '[]'"),await Oe(e,"local_workout_sessions","actions_customized","INTEGER NOT NULL DEFAULT 0 CHECK (actions_customized IN (0, 1))"),await Oe(e,"local_workout_logs","action_index","INTEGER NOT NULL DEFAULT -1"),await Lp(e,"local_workout_set_drafts")&&(await el(e,"local_workout_set_drafts","note_edited")||(await e.execute("ALTER TABLE local_workout_set_drafts ADD COLUMN note_edited INTEGER NOT NULL DEFAULT 0 CHECK (note_edited IN (0, 1))"),await e.execute("UPDATE local_workout_set_drafts SET note_edited = 1 WHERE TRIM(note_text) <> ''"))),await Oe(e,"local_workout_sessions","routine_name_snapshot","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_workout_sessions","routine_sync_id_snapshot","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_workout_sessions","day_name_snapshot","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_workout_sessions","day_week_snapshot","INTEGER NULL"),await Oe(e,"local_workout_sessions","day_index_snapshot","INTEGER NULL"),await Oe(e,"local_workout_sessions","day_sync_id_snapshot","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_routines","archived","INTEGER NOT NULL DEFAULT 0 CHECK (archived IN (0, 1))"),await Oe(e,"local_routines","completed_weeks_json","TEXT NOT NULL DEFAULT '[]'"),await Oe(e,"local_workout_sessions","mood","TEXT NOT NULL DEFAULT ''");for(let n of["local_routines","local_training_days","local_slots","local_slot_entries","local_workout_sessions","local_workout_logs"])await Oe(e,n,"sync_id","TEXT NOT NULL DEFAULT ''"),await e.execute(`UPDATE ${n} SET sync_id = ${$s} WHERE sync_id IS NULL OR sync_id = ''`);await Oe(e,"local_sync_queue","event_id","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_sync_queue","device_id","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_sync_queue","entity_sync_id","TEXT NOT NULL DEFAULT ''"),await Oe(e,"local_sync_queue","server_seq","INTEGER NULL"),await e.execute(`UPDATE local_sync_queue SET event_id = ${$s} WHERE event_id IS NULL OR event_id = ''`),await e.execute("UPDATE local_sync_queue SET device_id = 'legacy-' || lower(hex(randomblob(16))) WHERE device_id IS NULL OR device_id = ''"),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_routines WHERE local_routines.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'routine'
     AND EXISTS (SELECT 1 FROM local_routines WHERE local_routines.id = local_sync_queue.entity_id)`),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_workout_sessions WHERE local_workout_sessions.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'workout_session'
     AND EXISTS (SELECT 1 FROM local_workout_sessions WHERE local_workout_sessions.id = local_sync_queue.entity_id)`),await e.execute(`UPDATE local_sync_queue SET entity_sync_id = entity_type || ':' || (SELECT sync_id FROM local_workout_logs WHERE local_workout_logs.id = local_sync_queue.entity_id)
     WHERE (entity_sync_id IS NULL OR entity_sync_id = '') AND entity_type = 'workout_log'
     AND EXISTS (SELECT 1 FROM local_workout_logs WHERE local_workout_logs.id = local_sync_queue.entity_id)`),await e.execute("UPDATE local_sync_queue SET status = 'synced' WHERE entity_sync_id IS NULL OR entity_sync_id = ''")}async function bu(e){let n=await e.schemaVersion();for(let t of Rp)await e.execute(t);await Oe(e,"custom_exercises","sync_id","TEXT NOT NULL DEFAULT ''"),await e.execute(`UPDATE custom_exercises SET sync_id = ${$s} WHERE sync_id IS NULL OR sync_id = ''`);for(let t of Mp)await e.execute(t);n<2&&await e.execute("PRAGMA user_version = 2")}var vu="yours-backup",ku=1,br="local_training.sqlite",Wr="custom_exercises.sqlite",Tu="pending-restore.json";function z(e,...n){let t=e.replace(/\/+$/,"");for(let r of n){let o=r.replace(/^\/+|\/+$/g,"");o&&(t=`${t}/${o}`)}return t}async function Op(e,n,t=2){return{format:vu,formatVersion:ku,createdAt:n,app:"Yours-Scripting",protocolVersion:t,files:e}}async function wu(e,n){let t=[],r=z(n,"manifest.json");if(!await e.exists(r))return{valid:!1,errors:["缺少 manifest.json"],manifest:null,dbFiles:[],imageFiles:[]};let o=null;try{o=JSON.parse(await e.readText(r))}catch{return{valid:!1,errors:["manifest.json 无法解析"],manifest:null,dbFiles:[],imageFiles:[]}}(o.format!==vu||o.formatVersion!==ku)&&t.push(`不支持的备份格式或版本: ${o.format} v${o.formatVersion}`);let i=z(n,"databases"),a=await e.exists(i)?await e.listDir(i):[];a.includes(br)||t.push(`缺少 ${br}`),a.includes(Wr)||t.push(`缺少 ${Wr}`);for(let s of o.files??[]){let c=z(n,s.path);if(!await e.exists(c)){t.push(`清单文件缺失: ${s.path}`);continue}let d=await e.readBytes(c),f=s.bytes??s.length;if(f!=null&&d.length!==f){t.push(`文件大小不匹配: ${s.path}`);continue}s.sha256&&(await e.sha256(d)).toLowerCase()!==s.sha256.toLowerCase()&&t.push(`SHA-256 校验失败: ${s.path}`)}let l=z(n,"images/exercises"),g=await e.exists(l)?await e.listDir(l):[];return{valid:t.length===0,errors:t,manifest:o,dbFiles:a,imageFiles:g}}async function zi(e){let{fs:n,dataDir:t,tempDir:r,outputZipPath:o,store:i,vacuumSnapshot:a}=e,l=e.protocolVersion??2,g=new Date().toISOString(),s=z(r,`yours-backup-${Date.now()}`),c=z(s,"databases"),d=z(s,"images/exercises"),f=z(s,"settings");await n.mkdir(c),await n.mkdir(d),await n.mkdir(f);let m=[],A=async(C,E)=>{let x=await n.readBytes(E),b=await n.sha256(x);m.push({path:C,bytes:x.length,length:x.length,sha256:b})};for(let C of[br,Wr]){let E=z(c,C);if(a)await a(C,E);else{let x=z(t,C);await n.exists(x)&&await n.writeBytes(E,await n.readBytes(x))}await n.exists(E)&&await A(`databases/${C}`,E)}let p=z(t,"images/exercises");if(await n.exists(p))for(let C of await n.listDir(p)){let E=z(p,C),x=z(d,C);await n.writeBytes(x,await n.readBytes(E)),await A(`images/exercises/${C}`,x)}let y=JSON.stringify(zd(i),null,2),k=z(f,"app_settings.json");await n.writeText(k,y),await A("settings/app_settings.json",k);let T=JSON.stringify(Qd(i,g,l),null,2),S=z(f,"sync_settings.json");await n.writeText(S,T),await A("settings/sync_settings.json",S);let v=await Op(m,g,l);await n.writeText(z(s,"manifest.json"),JSON.stringify(v,null,2)),await n.exists(o)&&await n.remove(o),await n.zip(s,o),await n.remove(s),i.set(H.lastBackupAt,g);let B=g.slice(0,10);return i.set(H.lastBackupDateKey,B),{zipPath:o,fileCount:m.length+1,createdAt:g,manifest:v}}var xu="local.yours.activeFolder";function Ga(e,n){let t=n.get(xu);return t&&/^restore-\d+$/.test(t)?z(e,t):e}async function Eu(e,n,t,r,o,i){let a=Date.now();for(;await e.exists(z(n,`restore-${a}`));)a++;let l=`restore-${a}`,g=z(n,l);await e.mkdir(g);let s=await Wp(e,g,g,r);if(!s.staged)throw new Error(s.errors.join("; "));let c=new Map,d=await tl(e,g,t,{...o,set:(f,m)=>{c.set(f,m)}});if(!d.applied)throw new Error(d.error||"Restore failed");if(await i(g),o.set(xu,l),Ga(n,o)!==g)throw new Error("Unable to activate backup");for(let[f,m]of c)o.set(f,m)}async function Wp(e,n,t,r){let o=z(t,`yours-restore-verify-${Date.now()}`);await e.mkdir(o);try{await e.unzip(r,o);let i=await wu(e,o);if(!i.valid)return{staged:!1,errors:i.errors};let a=z(n,"staged-restore.zip");return await e.writeBytes(a,await e.readBytes(r)),await e.writeText(z(n,Tu),JSON.stringify({stagedZip:a,stagedAt:new Date().toISOString(),backupCreatedAt:i.manifest?.createdAt??null})),{staged:!0,errors:[]}}finally{await e.exists(o)&&await e.remove(o)}}async function tl(e,n,t,r){let o=z(n,Tu);if(!await e.exists(o))return{applied:!1,restoredFiles:0};let i=z(n,"staged-restore.zip");try{let g=JSON.parse(await e.readText(o));g.stagedZip&&(i=g.stagedZip)}catch{}if(!await e.exists(i))return await e.remove(o),{applied:!1,restoredFiles:0,error:"暂存恢复包不存在"};let a=z(t,`yours-restore-apply-${Date.now()}`),l=z(t,`yours-restore-safety-${Date.now()}`);await e.mkdir(a),await e.mkdir(l);try{await e.unzip(i,a);let g=await wu(e,a);if(!g.valid)return await e.remove(o),{applied:!1,restoredFiles:0,error:g.errors.join("; ")};for(let f of[br,Wr])for(let m of["","-wal","-shm"]){let A=z(n,f+m);await e.exists(A)&&await e.writeBytes(z(l,f+m),await e.readBytes(A))}for(let f of[br,Wr])for(let m of["","-wal","-shm"]){let A=z(n,f+m);await e.exists(A)&&await e.remove(A)}let s=0;for(let f of g.dbFiles){let m=z(a,"databases",f),A=z(n,f);await e.writeBytes(A,await e.readBytes(m)),s+=1}let c=z(n,"images/exercises");await e.mkdir(c);for(let f of g.imageFiles)await e.writeBytes(z(c,f),await e.readBytes(z(a,"images/exercises",f))),s+=1;let d=z(a,"settings/app_settings.json");if(await e.exists(d)){let f=JSON.parse(await e.readText(d)),m=f.sharedPreferences,A=f.themeMode??m?.yours_theme_mode,p=f.locale??m?.yours_locale,y=f.volumeRange??m?.["profile.volumeRange"]??m?.["flutter.profile.volumeRange"],k=m?.["home.widgets.calendar"]??m?.["flutter.home.widgets.calendar"];if(A&&r.set(H.themeMode,A),p&&r.set(H.locale,p),y&&r.set(H.volumeRange,y),typeof k=="boolean"&&r.set(H.homeShowCalendar,k),f.extra)for(let[T,S]of Object.entries(f.extra))Ws(T)&&r.set(T,S)}return await e.remove(o),await e.remove(i),{applied:!0,restoredFiles:s}}catch(g){for(let s of[br,Wr])for(let c of["","-wal","-shm"]){let d=z(l,s+c);await e.exists(d)&&await e.writeBytes(z(n,s+c),await e.readBytes(d))}return{applied:!1,restoredFiles:0,error:g instanceof Error?g.message:String(g)}}finally{await e.exists(a)&&await e.remove(a),await e.exists(l)&&await e.remove(l)}}function Va(){let e=FileManager.appGroupDocumentsDirectory||FileManager.documentsDirectory,n=z(e,"Yours");return FileManager.existsSync(n)||FileManager.createDirectorySync(n,!0),n}function Pu(){let e=z(FileManager.temporaryDirectory,"Yours");return FileManager.existsSync(e)||FileManager.createDirectorySync(e,!0),e}function nl(){return{get(e){return Storage.get(e)},set:(e,n)=>Storage.set(e,n),remove:e=>Storage.remove(e),keys:()=>Storage.keys()}}async function Ka(){return await Keychain.get(H.keychainToken)??""}async function Du(e){let n=e.trim();n&&await Keychain.set(H.keychainToken,n)}async function Bu(){try{Keychain.remove(H.keychainToken)}catch{}}function qa(){try{if(!FileManager.isiCloudEnabled)return{available:!1,state:"signedOut",dirPath:null};let e=FileManager.iCloudDocumentsDirectory;return e?{available:!0,state:"available",dirPath:z(e,"Yours/backups")}:{available:!1,state:"unavailable",dirPath:null}}catch{return{available:!1,state:"unavailable",dirPath:null}}}function Cu(e){let n=Data.fromArrayBuffer(e.buffer.slice(e.byteOffset,e.byteOffset+e.byteLength));if(!n)throw new Error("Failed to convert Uint8Array to Data");return n}function Fp(e){return e.toUint8Array()??new Uint8Array}function Iu(){return{exists:e=>FileManager.exists(e),readText:e=>FileManager.readAsString(e),writeText:(e,n)=>FileManager.writeAsString(e,n),async readBytes(e){let n=await FileManager.readAsData(e);return Fp(n)},async writeBytes(e,n){await FileManager.writeAsData(e,Cu(n))},listDir:e=>FileManager.readDirectory(e),mkdir:e=>FileManager.createDirectory(e,!0),remove:e=>FileManager.remove(e),zip:(e,n)=>FileManager.zip(e,n,!1),unzip:(e,n)=>FileManager.unzip(e,n),async sha256(e){return Crypto.sha256(Cu(e)).toHexString()}}}function Nu(){return{exists:e=>FileManager.exists(e),readText:e=>FileManager.readAsString(e),writeText:(e,n)=>FileManager.writeAsString(e,n),listDir:e=>FileManager.readDirectory(e),mkdir:e=>FileManager.createDirectory(e,!0),move:(e,n)=>FileManager.rename(e,n)}}async function rl(e){let n=z(e,br),t=z(e,Wr),r=SQLite.open(n),o=SQLite.open(t),i=is(r),a=is(o);return await Su(i),await bu(a),{trainingDb:i,exerciseDb:a}}var zp=2,Qp=300*1e3,Up="/api/yours-sync/status",Ru="/api/yours-sync/events";function _a(){let e=t=>t.trim().replace(/\/+$/,""),n=t=>t.trim()?{Authorization:`Bearer ${t.trim()}`}:{};return{async getStatus(t,r){let o=await fetch(`${e(t)}${Up}`,{method:"GET",headers:{...n(r),Accept:"application/json"}});if(!o.ok)throw new Error(`Status HTTP ${o.status}`);let i=await o.json();return{protocolVersion:Number(i.protocolVersion??2),latestSeq:Number(i.latestSeq??i.cursor??0),hasBackup:!!(i.hasBackup??i.latestBackup??!1)}},async postEvents(t,r,o){let i=await fetch(`${e(t)}${Ru}`,{method:"POST",headers:{...n(r),"Content-Type":"application/json; charset=utf-8",Accept:"application/json"},body:JSON.stringify({schemaVersion:zp,client:"yours",createdAt:new Date().toISOString(),events:o})});if(!i.ok)throw new Error(`Push events HTTP ${i.status}`);try{let a=await i.json();return{acceptedSeq:a.latestSeq??a.serverSeq}}catch{return{}}},async getEvents(t,r,o,i){let a=`${e(t)}${Ru}?after=${o}&limit=${i}`,l=await fetch(a,{method:"GET",headers:{...n(r),Accept:"application/json"}});if(!l.ok)throw new Error(`Pull events HTTP ${l.status}`);let g=await l.json(),s=Array.isArray(g.events)?g.events:[];return{events:s,hasMore:!!(g.hasMore??s.length>=i)}}}}var Za=!1;function Mu(e,n=Date.now()){if(Za)return!1;let t=!!e.get(H.serverEnabled),r=String(e.get(H.serverUrl)??"").trim();if(!t||!r)return!1;let o=e.get(H.serverLastSyncAt);if(!o)return!0;let i=Date.parse(o);return Number.isFinite(i)?n-i>=Qp:!0}async function ol(e){if(Za)return{status:"skipped",pushedCount:0,appliedCount:0,cursor:Number(e.store.get(H.serverLastCursor)??0),message:"同步正在进行中"};let n=String(e.store.get(H.serverUrl)??"").trim();if(!n)return{status:"skipped",pushedCount:0,appliedCount:0,cursor:Number(e.store.get(H.serverLastCursor)??0),message:"未配置同步服务器地址"};Za=!0;let t=e.nowMs??(()=>Date.now()),r=Gr(e.store),o=Number(e.store.get(H.serverLastCursor)??0),i=0,a=0;try{let l=await e.getToken(),g=await e.transport.getStatus(n,l);if(!await e.trainingRepo.hasAnyVisibleData()&&g.hasBackup)return{status:"needs_initial_restore",pushedCount:0,appliedCount:0,cursor:o,message:"远端已有快照，请先执行初始恢复"};let c=await e.trainingRepo.listPendingSyncEvents(100),d=new Set;if(c.length>0){let A=c.map(y=>{let k=String(y.entity_sync_id??"");k&&d.add(k);let T={};try{T=JSON.parse(String(y.payload??"{}"))}catch{T={}}return{eventId:String(y.event_id??""),deviceId:String(y.device_id??r),entityType:String(y.entity_type??""),entitySyncId:k,action:String(y.action??"upsert"),payload:T}}),p=await e.transport.postEvents(n,l,A);await e.trainingRepo.markSyncEventsSynced(A.map(y=>y.eventId),p.acceptedSeq??null),i=A.length}e.createSafetyBackup&&await e.createSafetyBackup();let f=!0,m=50;for(;f;){let A=await e.transport.getEvents(n,l,o,m);if(A.events.length===0)break;for(let p of A.events){let y=p.deviceId===r,k=d.has(p.entitySyncId);!y&&!k&&(await Yp(p,e.trainingRepo,e.exerciseRepo),a+=1),p.serverSeq>o&&(o=p.serverSeq,e.store.set(H.serverLastCursor,o))}f=A.hasMore}return e.uploadSnapshot&&(i>0||a>0)&&(await e.uploadSnapshot(n,l),e.store.set(H.serverLastBackupAt,new Date(t()).toISOString())),e.store.set(H.serverLastSyncAt,new Date(t()).toISOString()),{status:"synced",pushedCount:i,appliedCount:a,cursor:o,message:`同步完成：上传 ${i}，应用 ${a}`}}catch(l){return{status:"error",pushedCount:i,appliedCount:a,cursor:o,message:l instanceof Error?l.message:String(l)}}finally{Za=!1}}async function Yp(e,n,t){let r=e.payload??{},o=String(r.syncId??e.entitySyncId.split(":")[1]??"").trim();if(o){if(e.entityType==="routine"){let i=await n.getRoutineBySyncId(o);if(e.action==="delete"||r.deleted===!0){i&&await n.deleteRoutine(i.id);return}if(i?.deleted)return;await n.saveRoutine({id:i?.id,syncId:o,name:String(r.name??i?.name??"未命名计划"),totalWeeks:Number(r.totalWeeks??i?.totalWeeks??4),daysPerWeek:Number(r.daysPerWeek??i?.daysPerWeek??4),archived:!!(r.archived??i?.archived??!1),completedWeeks:Array.isArray(r.completedWeeks)?r.completedWeeks:i?.completedWeeks??[]});return}if(e.entityType==="custom_exercise"){let i=await t.getBySyncId(o);if(e.action==="delete"||r.deleted===!0){i&&await t.deleteExercise(i.id);return}if(i?.deleted)return;await t.saveExercise({id:i?.id,syncId:o,chineseName:String(r.chineseName??i?.chineseName??""),englishName:String(r.englishName??i?.englishName??""),bodyPart:String(r.bodyPart??i?.bodyPart??"未分类"),equipment:String(r.equipment??i?.equipment??""),primaryMuscles:String(r.primaryMuscles??i?.primaryMuscles??""),description:String(r.description??i?.description??""),isCustom:!0});return}e.entityType==="workout_session"||e.entityType}}var $a="yours-vault",es=1;function Xp(e){return e.trim().replace(/[\/\\:*?"<>|]+/g,"-").replace(/\s+/g,"-").replace(/-+/g,"-").replace(/^-|-$/g,"")||"item"}async function Lu(e,n,t,r){let o=new Date().toISOString(),i=z(n,"plans"),a=z(n,"logs"),l=z(n,"exercises"),g=z(n,"inbox"),s=z(n,"inbox/imported"),c=z(n,"reports");for(let p of[n,i,a,l,g,s,c])await e.mkdir(p);let d=await t.listRoutines({includeArchived:!0,includeDeleted:!1});for(let p of d){let y=await t.listDaysForRoutine(p.id),k={format:$a,kind:"plan",schemaVersion:es,syncId:p.syncId,name:p.name,totalWeeks:p.totalWeeks,daysPerWeek:p.daysPerWeek,archived:p.archived,completedWeeks:p.completedWeeks,days:y.map(S=>({syncId:S.syncId,week:S.week,day:S.day,name:S.name,actions:S.actions}))},T=`${Xp(p.name)}-${p.id}.plan.json`;await e.writeText(z(i,T),JSON.stringify(k,null,2))}let f=await t.listAllSessionsWithLogs();for(let p of f){let{session:y,logs:k}=p,T=wn(y.startedAt),[S,v]=T.split("-"),B=z(a,S,v);await e.mkdir(B);let C={format:$a,kind:"workout",schemaVersion:es,syncId:y.syncId,routineName:y.routineNameSnapshot,dayName:y.dayNameSnapshot,startedAt:new Date(y.startedAt*1e3).toISOString(),endedAt:y.endedAt?new Date(y.endedAt*1e3).toISOString():null,mood:y.mood,note:y.note,actionsSnapshot:y.actionsSnapshot,logs:k.map(x=>({syncId:x.syncId,exerciseName:x.exerciseName,actionIndex:x.actionIndex,setIndex:x.setIndex,recordMode:x.recordMode,weight:x.weight,reps:x.reps,durationSeconds:x.durationSeconds,restSeconds:x.restSeconds,note:x.note}))},E=`${T}-session-${y.id}.workout.json`;await e.writeText(z(B,E),JSON.stringify(C,null,2))}let m=await r.listExercises({includeDeleted:!1});await e.writeText(z(l,"custom-exercises.json"),JSON.stringify({format:$a,kind:"exercises",schemaVersion:es,exportedAt:o,exercises:m},null,2));let A=z(g,"README.txt");return await e.exists(A)||await e.writeText(A,`将 *.exercise.json 和 *.plan.json 放入此目录，然后在「有思 Yours」中点击导入。
导入顺序：先动作，后计划。成功导入的文件会自动移入 imported/。
`),await e.writeText(z(n,"manifest.json"),JSON.stringify({format:$a,version:es,exportedAt:o,counts:{plans:d.length,workouts:f.length,exercises:m.length},directories:{plans:"plans",logs:"logs",exercises:"exercises",inbox:"inbox",reports:"reports"}},null,2)),{vaultDir:n,planCount:d.length,workoutCount:f.length,exerciseCount:m.length,exportedAt:o}}async function Hu(e,n,t,r){let o=z(n,"inbox"),i=z(n,"inbox/imported");await e.mkdir(i);let a={importedPlans:0,importedExercises:0,importedFiles:[],fileResults:[]};if(!await e.exists(o))return a;let l=(await e.listDir(o)).sort(),g=l.filter(f=>f.endsWith(".exercise.json")),s=l.filter(f=>f.endsWith(".plan.json"));for(let f of g){let m=z(o,f);try{let A=JSON.parse(await e.readText(m)),p=Array.isArray(A.exercises)?A.exercises:[A];for(let y of p){let k=String(y.chineseName??y.name??"").trim();if(!k)throw new Error("缺少动作名称 chineseName/name");await r.saveExercise({syncId:typeof y.syncId=="string"?y.syncId:void 0,chineseName:k,englishName:typeof y.englishName=="string"?y.englishName:"",bodyPart:typeof y.bodyPart=="string"?y.bodyPart:"未分类",equipment:typeof y.equipment=="string"?y.equipment:"",primaryMuscles:typeof y.primaryMuscles=="string"?y.primaryMuscles:"",description:typeof y.description=="string"?y.description:"",isCustom:!0}),a.importedExercises+=1}await e.move(m,z(i,f)),a.importedFiles.push(f),a.fileResults.push({fileName:f,type:"exercise",status:"imported",message:"动作已导入",missingExercises:[]})}catch(A){a.fileResults.push({fileName:f,type:"exercise",status:"failed",message:A instanceof Error?A.message:String(A),missingExercises:[]})}}let c=await r.listExercises(),d=new Set;for(let f of c)f.chineseName&&d.add(f.chineseName.trim().toLowerCase()),f.englishName&&d.add(f.englishName.trim().toLowerCase());for(let f of s){let m=z(o,f);try{let A=JSON.parse(await e.readText(m)),p=String(A.name??"").trim();if(!p)throw new Error("缺少计划名称 name");let y=[];for(let T of A.days??[])for(let S of T.actions??[]){let v=String(S.exerciseName??"").trim();v&&c.length>0&&!d.has(v.toLowerCase())&&(y.includes(v)||y.push(v))}if(y.length>0){a.fileResults.push({fileName:f,type:"plan",status:"failed",message:`缺少动作: ${y.join("、")}`,missingExercises:y});continue}let k;if(A.syncId){let T=await t.getRoutineBySyncId(A.syncId);T&&(k=T.id)}if(k==null){let S=(await t.listRoutines({includeArchived:!0})).filter(v=>v.name.trim().toLowerCase()===p.toLowerCase());if(S.length>1)throw new Error(`存在多个同名计划「${p}」，请提供 syncId 以避免歧义`);S.length===1&&(k=S[0].id)}await t.saveRoutine({id:k,syncId:A.syncId,name:p,totalWeeks:A.totalWeeks??4,daysPerWeek:A.daysPerWeek??4,archived:A.archived??!1,completedWeeks:A.completedWeeks??[],days:A.days??[]}),a.importedPlans+=1,await e.move(m,z(i,f)),a.importedFiles.push(f),a.fileResults.push({fileName:f,type:"plan",status:"imported",message:"计划已导入",missingExercises:[]})}catch(A){a.fileResults.push({fileName:f,type:"plan",status:"failed",message:A instanceof Error?A.message:String(A),missingExercises:[]})}}return a}function So(e,n){return`${e}:${n}`}function Fr(e){return e==null||!Number.isFinite(e)?"":(Number.isInteger(e),String(e))}function Ou(e){let n=e.trim();if(!n)return null;let t=Number(n);return Number.isFinite(t)?t:null}function il(e){let n=Ou(e);return n==null?null:Math.round(n)}var ts=class{repo;nowMs;onRestOvertimeHaptic;onChange;session=null;actions=[];logs=[];drafts=new Map;flatSets=[];exerciseIndex=0;setIndex=1;finished=!1;saving=!1;lastError=null;expectedFlatState=null;restTimer=Wn();constructor(n){this.repo=n.repo,this.nowMs=n.nowMs??(()=>Date.now()),this.onRestOvertimeHaptic=n.onRestOvertimeHaptic,this.onChange=n.onChange}emit(){this.onChange?.()}load(n,t,r){this.session=n,this.actions=n.actionsSnapshot.map(i=>({...i})),this.logs=[...t],this.drafts=new Map;for(let i of r)this.drafts.set(So(i.actionIndex,i.setIndex),{...i});this.flatSets=Zs(this.actions),this.restTimer=Wn(),this.lastError=null;let o=Fo(this.flatSets,this.logs,-1);if(this.flatSets.length===0)this.finished=!0,this.expectedFlatState=null,this.exerciseIndex=0,this.setIndex=1;else if(o==null){this.finished=!0,this.expectedFlatState=null;let i=this.flatSets[this.flatSets.length-1];this.exerciseIndex=i.exerciseIndex,this.setIndex=i.setIndex}else{this.finished=!1,this.expectedFlatState=o;let i=this.flatSets[o];this.exerciseIndex=i.exerciseIndex,this.setIndex=i.setIndex}this.emit()}clear(){this.session=null,this.actions=[],this.logs=[],this.drafts.clear(),this.flatSets=[],this.exerciseIndex=0,this.setIndex=1,this.finished=!1,this.expectedFlatState=null,this.restTimer=Wn(),this.lastError=null,this.emit()}get flatIndex(){return Wi(this.flatSets,this.exerciseIndex,this.setIndex)}get expectedFlat(){return $c(this.flatSets,this.logs,this.expectedFlatState,this.restTimer.active?this.restTimer.targetFlat:null)}get isActive(){return this.session!=null&&this.session.endedAt==null}get currentAction(){return this.actions[this.exerciseIndex]??null}get savedLogForCurrent(){return this.getSavedLog(this.exerciseIndex,this.setIndex)}getSavedLog(n,t){for(let r=this.logs.length-1;r>=0;r--){let o=this.logs[r];if(o.actionIndex===n&&o.setIndex===t)return o}return null}resolveInputs(n,t){let r=this.actions[n],o=this.drafts.get(So(n,t)),i=this.getSavedLog(n,t),a=$e(r?.recordMode)==="free",l=o!=null?o.weightText:i!=null?Fr(i.hasActualValues?i.actualWeight:i.weight):Fr(r?.targetWeight),g=o!=null?o.repsText:i!=null?Fr(i.hasActualValues?i.actualReps:i.reps):a?"":Fr(r?.targetReps),s=o!=null?o.durationText:i!=null?Fr(i.hasActualValues?i.actualDurationSeconds:i.durationSeconds):a?Fr(r?.targetDurationSeconds??0):"",c=o!=null?o.restText:i?.restSeconds!=null?Fr(i.restSeconds):Fr(r?.restSeconds),d=o!=null?o.noteText:i!=null?i.note:"",f=o!=null?o.noteEdited:i!=null?i.noteEdited:!1;return{weightText:l,repsText:g,durationText:s,restText:c,noteText:d,noteEdited:f}}getCardViewModels(){let n=this.expectedFlat;return this.flatSets.map((t,r)=>{let o=this.actions[t.exerciseIndex],i=eu(this.flatSets,this.logs,r,n),a=$e(o.recordMode)==="free";return{flatIndex:r,exerciseIndex:t.exerciseIndex,setIndex:t.setIndex,targetSets:Zt(o.recordMode,o.targetSets),action:o,status:i,isDone:i==="done",isFreeRecord:a,inputs:this.resolveInputs(t.exerciseIndex,t.setIndex),savedLog:this.getSavedLog(t.exerciseIndex,t.setIndex)}})}jumpToFlat(n){if(this.flatSets.length===0||n<0||n>=this.flatSets.length)return!1;let t=this.flatSets[n];return this.finished=!1,this.exerciseIndex=t.exerciseIndex,this.setIndex=t.setIndex,this.emit(),!0}noteWrites=Promise.resolve();async saveNote(n,t){if(!this.isActive||this.saving)return!1;this.saving=!0,this.lastError=null,this.emit();try{await this.noteWrites;let r=this.drafts.get(So(n,t));if(!r)return!0;let o=this.getSavedLog(n,t);return o&&(r.noteText!==o.note||r.noteEdited!==o.noteEdited)?await this.repo.saveCompletedNote(o,r):await this.repo.upsertSetDraft(r),!0}catch(r){return this.lastError=r instanceof Error?r.message:String(r),!1}finally{this.saving=!1,this.emit()}}async updateDraft(n,t,r){if(!this.session)return;let o=this.resolveInputs(n,t),i={sessionId:this.session.id,actionIndex:n,setIndex:t,weightText:r.weightText!==void 0?r.weightText:o.weightText,repsText:r.repsText!==void 0?r.repsText:o.repsText,durationText:r.durationText!==void 0?r.durationText:o.durationText,restText:r.restText!==void 0?r.restText:o.restText,noteText:r.noteText!==void 0?r.noteText:o.noteText,noteEdited:r.noteEdited!==void 0?r.noteEdited:o.noteEdited,updatedAt:Math.floor(this.nowMs()/1e3)};if(this.drafts.set(So(n,t),i),this.emit(),r.noteText===void 0){await this.repo.upsertSetDraft(i);return}this.noteWrites=this.noteWrites.then(async()=>{this.drafts.get(So(n,t))===i&&await this.repo.upsertSetDraft(i)}).catch(a=>{this.lastError=a instanceof Error?a.message:String(a),this.emit()}),await this.noteWrites}async submitSet(n,t,r){if(!this.session||this.saving)return{ok:!1,isUpdate:!1,targetFlat:null,finishedNow:!1};let o=this.actions[n];if(!o)return{ok:!1,isUpdate:!1,targetFlat:null,finishedNow:!1};let a=this.getSavedLog(n,t)!=null,g={...this.resolveInputs(n,t),...r},s=$e(o.recordMode),c=Ou(g.weightText),d=s==="free"?null:il(g.repsText),f=s==="free"?il(g.durationText):null,m=il(g.restText)??o.restSeconds??null,A=c??0,p=s==="free"?0:d??0,y=s==="free"?f??0:0,k=Wi(this.flatSets,n,t);this.saving=!0,this.lastError=null,this.emit();try{let T=this.restTimer,S=!a&&T.active&&T.adjusted?this.logs.find(E=>E.id===T.sourceLogId):void 0,v=await this.repo.saveSetLog({sessionId:this.session.id,routineId:this.session.routineId,dayId:this.session.dayId,exerciseName:o.exerciseName,actionIndex:n,setIndex:t,recordMode:s,weight:A,reps:p,durationSeconds:y,actualWeight:c,actualReps:d,actualDurationSeconds:f,restSeconds:m,note:g.noteText,noteEdited:g.noteEdited||g.noteText.trim().length>0},S?{logId:S.id,seconds:T.plannedSeconds}:void 0);S&&(S.restSeconds=T.plannedSeconds);let B=this.logs.findIndex(E=>E.actionIndex===n&&E.setIndex===t);if(B>=0?this.logs[B]=v:this.logs.push(v),this.drafts.delete(So(n,t)),a)return{ok:!0,isUpdate:!0,targetFlat:null,finishedNow:this.finished};let C=Fo(this.flatSets,this.logs,k);return C==null?(this.finished=!0,this.expectedFlatState=null,this.restTimer=Wn(),{ok:!0,isUpdate:!1,targetFlat:null,finishedNow:!0}):(this.finished=!1,this.expectedFlatState=C,this.exerciseIndex=this.flatSets[C].exerciseIndex,this.setIndex=this.flatSets[C].setIndex,m!=null&&m>0?this.restTimer=Ic(this.nowMs(),m,C,v.id):this.restTimer=Wn(),{ok:!0,isUpdate:!1,targetFlat:C,finishedNow:!1})}catch(T){return this.lastError=T instanceof Error?T.message:String(T),{ok:!1,isUpdate:a,targetFlat:null,finishedNow:!1}}finally{this.saving=!1,this.emit()}}async undoSet(n,t){if(!this.isActive||!this.session||this.saving)return;let r=this.getSavedLog(n,t);if(!r)return;let o={sessionId:this.session.id,actionIndex:n,setIndex:t,...this.resolveInputs(n,t),updatedAt:Math.floor(this.nowMs()/1e3)};this.saving=!0,this.lastError=null,this.emit();try{await this.repo.undoSetLog(o),this.drafts.set(So(n,t),o),this.logs=this.logs.filter(i=>i.id!==r.id),this.finished=!1,this.expectedFlatState=Wi(this.flatSets,n,t),this.exerciseIndex=n,this.setIndex=t,this.restTimer=Wn()}catch(i){this.lastError=i instanceof Error?i.message:String(i)}finally{this.saving=!1,this.emit()}}async undoLastFromCompletion(){if(!this.finished||!this.logs.length)return;let n=this.logs[this.logs.length-1];await this.undoSet(n.actionIndex,n.setIndex)}adjustRest(n){!this.restTimer.active||this.saving||(this.restTimer=Nc(this.restTimer,n,this.nowMs()),this.emit())}async skipRest(){if(!this.restTimer.active||this.saving)return;let{snapshot:n}=Li(this.restTimer,this.nowMs()),t=this.restTimer.sourceLogId;this.saving=!0,this.lastError=null,this.emit();try{if(t!=null){await this.repo.updateLogRestSeconds(t,n.elapsedSeconds);let r=this.logs.find(o=>o.id===t);r&&(r.restSeconds=n.elapsedSeconds)}this.restTimer=Wn()}catch(r){this.lastError=r instanceof Error?r.message:String(r)}finally{this.saving=!1,this.emit()}}tickRest(n){if(!this.restTimer.active)return;let t=n??this.nowMs(),{nextState:r,snapshot:o}=Li(this.restTimer,t);this.restTimer=r,o.shouldFireOvertimeHaptic&&this.onRestOvertimeHaptic?.()}async replaceAction(n,t){if(!this.session||!this.isActive||this.finished||this.saving||!t.name.trim())return!1;let r=this.actions[n];if(!r)return!1;let o=t.recordMode!==void 0?$e(t.recordMode):$e(r.recordMode),i=t.targetSets!==void 0?Math.max(1,Math.min(20,Math.round(t.targetSets))):Zt(o,r.targetSets),a=this.actions.map((c,d)=>d===n?{...c,exerciseName:t.name.trim(),exerciseId:t.id??null,exerciseSyncId:t.syncId??null,recordMode:o,targetSets:i,targetReps:o==="free"?null:t.targetReps!==void 0?t.targetReps:c.targetReps,targetWeight:t.targetWeight!==void 0?t.targetWeight:c.targetWeight,targetDurationSeconds:o==="free"?t.targetDurationSeconds!==void 0?t.targetDurationSeconds:c.targetDurationSeconds??0:null,restSeconds:t.restSeconds!==void 0?t.restSeconds:c.restSeconds,note:t.note!==void 0?t.note:c.note}:c),l=this.session;this.saving=!0,this.lastError=null,this.emit();try{await this.repo.updateSessionActionsSnapshot(l.id,a,n)}catch(c){return this.lastError=c instanceof Error?c.message:String(c),this.saving=!1,this.emit(),!1}if(this.saving=!1,this.session!==l)return!1;let g=this.restTimer,s=g.active&&g.targetFlat!=null?this.flatSets[g.targetFlat]:null;this.actions=a,this.session={...this.session,actionsSnapshot:a,actionsCustomized:!0};for(let c of this.drafts.keys())c.startsWith(`${n}:`)&&this.drafts.delete(c);if(this.flatSets=Zs(this.actions),this.exerciseIndex===n&&this.setIndex>i&&(this.setIndex=i),this.expectedFlatState=Fo(this.flatSets,this.logs,this.flatIndex-1),s){let c=s.exerciseIndex===n?Math.min(s.setIndex,i):s.setIndex,d=Wi(this.flatSets,s.exerciseIndex,c),f=Fo(this.flatSets,this.logs,d-1);this.restTimer=f==null?Wn():{...g,targetFlat:f}}return this.emit(),!0}async finishWorkout(n={}){let t=this.session;if(!t||!this.isActive||this.saving)return!1;this.saving=!0,this.emit();try{await this.noteWrites;let r=[];for(let i of this.drafts.values()){if(!i.noteEdited||i.sessionId!==t.id)continue;let a=this.getSavedLog(i.actionIndex,i.setIndex);a&&(!a.noteEdited||i.noteText!==a.note)&&r.push({log:a,draft:i})}let o=Math.floor(this.nowMs()/1e3);return await this.repo.finishSession(t.id,{...n,endedAt:o},r),this.session={...t,endedAt:o,note:n.note??t.note,mood:n.mood!==void 0?n.mood:t.mood},this.restTimer=Wn(),this.finished=!0,!0}finally{this.saving=!1,this.emit()}}get elapsedSeconds(){let n=Math.floor(this.nowMs()/1e3),t=this.session?.startedAt??n,r=this.session?.endedAt??n;return Math.max(0,r-t)}getSummaryCounts(){let n=0;for(let i of this.flatSets)$e(this.actions[i.exerciseIndex].recordMode)!=="free"&&(n+=1);let t=0,r=0,o=0;for(let i of this.logs)$e(i.recordMode)==="free"?r+=1:(t+=1,o+=(i.weight||0)*(i.reps||0));return{doneStandardSets:t,totalStandardSets:n,doneFreeRecords:r,totalVolume:o,totalElapsedSeconds:this.elapsedSeconds}}isSetDoneAt(n){return Fi(this.flatSets,this.logs,n)}};function th(){return{firstWorkoutDayKey:null,totalWorkoutDays:0,volumeByRange:{day:0,week:0,month:0,year:0}}}function Ah({controller:e,locale:n,palette:t,isLandscapeTablet:r,onOpen:o}){let i=e.restTimer.active?Li(e.restTimer,Date.now()).snapshot:null,a=!!(i?.active&&!e.finished),l=!!(a&&i?.isOvertime),g=l?t.success:t.accent,s=l?u(n,"workoutRestBubbleOver"):a&&i?u(n,"workoutRestBubble",{time:Ua(i.remainingSeconds)}):ji(e.elapsedSeconds);return Oo(!l),<Sl frame={{maxWidth:"infinity"}}padding={{trailing:18,bottom:r?18:88}}>
      <Zp/>
      <Al action={o}buttonStyle="plain">
        <Sl spacing={7}padding={{horizontal:14,vertical:10}}background={<Ft palette={t}radius={22}tint={g}/>}>
          <Jp systemName={l?"bolt.fill":"timer"}font={16}foregroundStyle="#FFFFFF"/>
          <Ui font={Gn.body}fontWeight="black"foregroundStyle="#FFFFFF"monospacedDigit={!0}>
            {s}
          </Ui>
        </Sl>
      </Al>
    </Sl>}function Sh({wide:e,width:n}){let[t,r]=Fe(()=>Ga(Va(),nl()));return<Th key={t}dataDir={t}isLandscapeTablet={e}width={n}reload={r}/>}function Th({isLandscapeTablet:e,width:n,dataDir:t,reload:r}){let o=ns(()=>nl(),[]),i=ns(()=>Iu(),[]),a=ns(()=>Nu(),[]),l=Qu.useDismiss(),g=ns(()=>Pu(),[]),[s,c]=Fe(!1),[d,f]=Fe(null),m=eh("home"),[A,p]=Fe(!1),[y,k]=Fe(()=>o.get(H.themeMode)??"system"),[T,S]=Fe(()=>o.get(H.locale)??"system"),[v,B]=Fe(()=>!!(o.get(H.reduceMotion)??!1)),[C,E]=Fe(()=>o.get(H.homeShowCalendar)??!0),[x,b]=Fe(()=>o.get(H.volumeRange)??"week"),[h,w]=Fe(()=>wn(Le())),[D,R]=Fe(!1),[M,W]=Fe([]),[Q,X]=Fe([]),[I,J]=Fe(0),[V,ee]=Fe(()=>th()),[L,Z]=Fe(0),[U,Ie]=Fe(null),[K,Xt]=Fe(null),[Un,Bn]=Fe(null),[O,_]=Fe(null),[Re,Pe]=Fe(""),[$,Ge]=Fe(null),[,Kt]=Fe(0),[,zr]=Fe(0),[vr,Uo]=Fe(null),bo=Wu.systemLanguage,te=qi(T,bo),vo=Wu.colorScheme==="dark",Se=Fl(y,vo);async function Pt(P,F){let[De,_e,jt]=await Promise.all([P.listRoutines({includeArchived:!0}),F.listExercises(),P.countPendingSyncEvents()]);return W(De),X(_e),J(jn=>jn+1),Z(jt),jt}zu(()=>{let P=!0;return(async()=>{try{let F=await tl(i,t,g,o);if(F.error)throw new Error(F.error);F.applied&&(k(o.get(H.themeMode)??y),S(o.get(H.locale)??T),b(o.get(H.volumeRange)??x),E(o.get(H.homeShowCalendar)??C),B(o.get(H.reduceMotion)??v));let{trainingDb:De,exerciseDb:_e}=await rl(t),jt=Gr(o),jn=new Vo(De,()=>jt),ko=new Jo(_e);await ko.seedIfEmpty(os);let bl=new ts({repo:jn,onRestOvertimeHaptic:()=>{HapticFeedback.heavyImpact(),setTimeout(()=>HapticFeedback.heavyImpact(),120)},onChange:()=>{P&&zr(Xo=>Xo+1)}}),Yi=await jn.findResumableSession();if(Yi&&bl.load(Yi.session,Yi.logs,Yi.drafts),!P)return;Uo({trainingRepo:jn,exerciseRepo:ko,controller:bl});let Uu=await Pt(jn,ko);c(!0);let Yu=wn(Le());if(Ud(o,Yu,Uu>0)){let Xo=z(t,"yours-daily-backup.zip");zi({fs:i,dataDir:t,tempDir:g,outputZipPath:Xo,store:o,vacuumSnapshot:async(Xu,ju)=>{await(Xu===br?De:_e).execute(`VACUUM INTO '${ju.replace(/'/g,"''")}'`)}}).catch(()=>{})}Mu(o)&&ol({store:o,trainingRepo:jn,exerciseRepo:ko,transport:_a(),getToken:Ka}).then(async Xo=>{P&&Xo.appliedCount>0&&await Pt(jn,ko)})}catch(F){P&&f(F instanceof Error?F.message:String(F))}})(),()=>{P=!1}},[]);let[Yn,Br]=Fe(""),[q,Me]=Fe(-1);if(zu(()=>{if(!vr||m.value!=="profile"||q===I)return;let P=!0;return Br(""),vr.trainingRepo.getProfileSummary(Le()).then(F=>{P&&(ee(F),Me(I))}).catch(F=>{P&&Br(String(F))}),()=>{P=!1}},[vr,m.value,I,q]),d)return<Qi spacing={12}padding={24}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Se.bg}>
        <Ui font="headline"foregroundStyle={Se.danger}>
          {be(te,"启动失败","Failed to launch","起動に失敗しました")}
        </Ui>
        <Ui font="caption"foregroundStyle={Se.muted}>
          {d}
        </Ui>
        <Al title={be(te,"退出","Exit","終了")}action={()=>l()}buttonStyle="bordered"/>
      </Qi>;if(!s||!vr)return<Qi spacing={12}frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Se.bg}>
        <Ur size={64}palette={Se}/>
        <Ui font={Gn.cardTitle}fontWeight="heavy"foregroundStyle={Se.fg}>
          {u(te,"appName")}
        </Ui>
        <Ui font={Gn.bodyMuted}foregroundStyle={Se.muted}>
          {be(te,"正在加载本地数据…","Loading local data…","ローカルデータを読み込み中…")}
        </Ui>
      </Qi>;let{trainingRepo:ze,exerciseRepo:Ve,controller:St}=vr,N=St.isActive?(()=>{let P=St.getSummaryCounts();return{dayName:St.session?.dayNameSnapshot||be(te,"训练中","In Progress","トレーニング中"),doneSets:P.doneStandardSets+P.doneFreeRecords,totalSets:St.flatSets.length}})():null,we=qa();function Ne(P){let F=P.replace(/\\/g,"/"),De=F.lastIndexOf("/");return De>=0?F.slice(De+1):F}function Dt(P){try{let De=FileManager.statSync(P).modificationDate;return De instanceof Date?De.getTime():typeof De=="number"?De:null}catch{return null}}async function qt(){let P=o.get(H.vaultBookmarkId);if(!P){let F=await DocumentPicker.pickDirectoryBookmark();if(!F)return null;o.set(H.vaultBookmarkId,F.bookmarkName),o.set(H.vaultDisplayName,F.bookmarkName||F.path),P=F.bookmarkName,Kt(De=>De+1)}return FileManager.bookmarkedPath(P)??null}let Wt={lastBackupAt:o.get(H.lastBackupAt)??null,lastICloudExportedAt:o.get(H.lastICloudExportedAt)??null,lastVaultExportedAt:o.get(H.lastVaultExportedAt)??null,iCloudStatus:we,pendingSyncCount:L,serverUrl:o.get(H.serverUrl)??"",serverLatestBackupAt:o.get(H.serverLastBackupAt)??null,serverStatusError:$,async onBackupAndShare(){let P=z(t,`yours-backup-${Date.now()}.zip`);return await zi({fs:i,dataDir:t,tempDir:g,outputZipPath:P,store:o}),o.set(H.lastBackupAt,new Date().toISOString()),Kt(F=>F+1),await ShareSheet.present([P]),{message:u(te,"profileBackupCreated",{name:Ne(P)}),tone:"success"}},async onExportBackupToICloud(){let P=qa();if(!P.available||!P.dirPath)return{message:P.state==="signedOut"?u(te,"profileICloudSignedOut"):u(te,"profileICloudContainerUnavailable"),tone:"muted"};await FileManager.createDirectory(P.dirPath,!0);let F=`yours-backup-${Date.now()}.zip`,De=z(P.dirPath,F);await zi({fs:i,dataDir:t,tempDir:g,outputZipPath:De,store:o});let _e=new Date().toISOString();return o.set(H.lastBackupAt,_e),o.set(H.lastICloudExportedAt,_e),Kt(jt=>jt+1),{message:u(te,"profileBackupExportedICloud",{name:F}),tone:"success"}},async onPickBackupFile(){let P=await DocumentPicker.pickFiles({types:["public.zip-archive"]});if(!P||P.length===0)return null;let F=P[0];return{path:F,name:Ne(F),modifiedAtMs:Dt(F),fromICloud:!1}},async onPickICloudBackup(){let P=qa();return!P.available||!P.dirPath||!FileManager.existsSync(P.dirPath)?null:(await FileManager.readDirectory(P.dirPath)).filter(_e=>_e.toLowerCase().endsWith(".zip")).map(_e=>{let jt=z(P.dirPath,_e);return{path:jt,name:_e,modifiedAtMs:Dt(jt),fromICloud:!0}}).sort((_e,jt)=>(jt.modifiedAtMs??0)-(_e.modifiedAtMs??0))[0]??null},async onRestoreBackupFile(P){let F=`yours-safety-${Date.now()}.zip`,De=z(t,F);return await zi({fs:i,dataDir:t,tempDir:g,outputZipPath:De,store:o}),await Eu(i,Va(),g,P.path,o,async _e=>{let{trainingDb:jt,exerciseDb:jn}=await rl(_e);await new Vo(jt,()=>Gr(o)).getDailyRecords(0,Le()+86400),await new Jo(jn).listExercises()}),{safetyBackupName:F}},async onExportVault(){let P=await qt();if(!P)return{message:u(te,"profileVaultExportFailed",{error:be(te,"未选择目录","No folder selected","フォルダ未選択")}),tone:"muted"};let F=await Lu(a,P,ze,Ve);return o.set(H.lastVaultExportedAt,new Date().toISOString()),Kt(De=>De+1),{message:u(te,"profileVaultExportSummary",{plans:F.planCount,workouts:F.workoutCount,exercises:F.exerciseCount}),tone:"success"}},async onImportVaultInbox(){let P=await qt();if(!P)return{message:u(te,"profileVaultImportFailed",{error:be(te,"未选择目录","No folder selected","フォルダ未選択")}),tone:"muted"};let F=await Hu(a,P,ze,Ve);await Pt(ze,Ve);let De=F.fileResults.filter(jt=>jt.status==="failed").length;if(F.importedPlans===0&&F.importedExercises===0&&De===0)return{message:u(te,"profileVaultImportNoFiles",{sources:"inbox/"}),tone:"muted"};let _e=De>0?u(te,"profileSkippedFiles",{count:De}):"";return{message:u(te,"profileVaultImportSummary",{plans:F.importedPlans,exercises:F.importedExercises,skipped:_e}),tone:De>0&&F.importedPlans===0&&F.importedExercises===0?"danger":"success"}},async onTestServerConnection(P){try{let F=await _a().getStatus(P.baseUrl,P.apiToken);return Ge(null),{available:!0,eventCount:F.latestSeq,protocolVersion:F.protocolVersion,latestBackupAt:null}}catch(F){return{available:!1,eventCount:0,errorMessage:F instanceof Error?F.message:String(F)}}},async onCopyServerDiagnostics(P){let F=["Yours server sync diagnostics",`generatedAt: ${new Date().toISOString()}`,`baseUrl: ${P.baseUrl||"(empty)"}`,`hasToken: ${!!P.apiToken.trim()}`,`pendingSyncCount: ${L}`,`lastSyncAt: ${o.get(H.serverLastSyncAt)??"(none)"}`];await Pasteboard.setString(F.join(`
`))},async onSaveServerSettings(P,F){let De=P.baseUrl.trim();o.set(H.serverUrl,De),o.set(H.serverEnabled,De.length>0),De?(P.apiToken.trim()&&await Du(P.apiToken),F?.available&&Ge(null)):(await Bu(),o.remove(H.serverLastBackupAt),Ge(null)),Kt(_e=>_e+1)},async onSyncServer(){let P=await ol({store:o,trainingRepo:ze,exerciseRepo:Ve,transport:_a(),getToken:Ka});return await Pt(ze,Ve),Kt(F=>F+1),{message:P.message,tone:P.status==="synced"?"success":P.status==="skipped"?"muted":"danger"}}},Mn=A&&St.isActive,Xn=[{key:"home",title:u(te,"tabHome")},{key:"plan",title:u(te,"tabPlan")},{key:"exercises",title:u(te,"tabExercises")},{key:"profile",title:u(te,"tabProfile")}],Yo={home:<Nd dataRevision={I}selectedDateKey={h}onSelectDate={w}openPosterRequested={D}onOpenPosterRequestHandled={()=>R(!1)}activeSessionSummary={N}showCalendar={C}onToggleShowCalendar={P=>{E(P),o.set(H.homeShowCalendar,P)}}repo={ze}locale={te}palette={Se}weatherPaused={v||m.value!=="home"||!!(U||O)}onOpenActiveWorkout={()=>p(!0)}onDataChanged={async()=>{await Pt(ze,Ve)}}/>,plan:<Wd routines={M}repo={ze}exercises={Q}locale={te}palette={Se}onStartDay={async(P,F)=>{let De=await ze.startSessionFromDay(P,F);St.load(De,[],[]),p(!0)}}onChanged={async()=>{await Pt(ze,Ve)}}/>,exercises:<_l exercises={Q}repo={Ve}locale={te}palette={Se}dataImagesDir={z(t,"images/exercises")}lastSavedEvent={K}deletingExerciseId={Un}onOpenSheet={Ie}onChanged={async()=>{await Pt(ze,Ve)}}/>,profile:Yn?<Al title={`${Yn} ↻`}action={()=>J(P=>P+1)}/>:<_d onExit={()=>l()}summary={V}volumeRange={x}onChangeVolumeRange={P=>{b(P),o.set(H.volumeRange,P)}}themeMode={y}onChangeThemeMode={P=>{k(P),o.set(H.themeMode,P)}}localeSetting={T}locale={te}onChangeLocale={P=>{S(P),o.set(H.locale,P)}}reduceMotion={v}onChangeReduceMotion={P=>{B(P),o.set(H.reduceMotion,P)}}dataActions={Wt}palette={Se}onOpenSheet={P=>{if(P==="serverSettings"){Ka().then(F=>{Pe(F),_("serverSettings")});return}_(P)}}/>},rs=Mn?<Au controller={St}exercises={Q}locale={te}palette={Se}reduceMotion={v}onMinimize={()=>p(!1)}onFinished={async P=>{St.clear(),p(!1),await Pt(ze,Ve),P?.openPoster&&(w(wn(Le())),R(!0)),m.setValue("home")}}/>:<Sl spacing={0}>
      {e?<Gl tabs={Xn}selected={m.value}onSelect={P=>{m.value!==P&&m.setValue(P)}}palette={Se}reduceMotion={v}/>:null}
      <Qi spacing={0}>
        <$p selection={m}tabViewStyle="tabBarOnly"tabBarMinimizeBehavior="never"tint={Se.accent}>
          {Xn.map(({key:P,title:F})=><_p key={P}value={P}label={<Gp title={F}icon={<Aa tabKey={P}/>}/>}>
              <Fu toolbarVisibility={{visibility:"hidden",bars:["tabBar"]}}>
                <Qi frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Se.bg}ignoresSafeArea={{regions:"container",edges:"all"}}allowsHitTesting={!1}/>
                {Yo[P]}
              </Fu>
            </_p>)}
        </$p>
        {e?null:<Jl availableWidth={n}tabs={Xn}selected={m.value}palette={Se}reduceMotion={v}onSelect={P=>{m.value!==P&&m.setValue(P)}}/>}
      </Qi>
    </Sl>;return<Fu alignment="bottom"frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Se.bg}preferredColorScheme={y==="system"?void 0:y}>
        <Qi frame={{maxWidth:"infinity",maxHeight:"infinity"}}background={Se.bg}ignoresSafeArea={{regions:"container",edges:"all"}}/>
        {rs}

        {}
        {!Mn&&St.isActive?<Ah controller={St}locale={te}palette={Se}isLandscapeTablet={e}onOpen={()=>p(!0)}/>:null}

        {}
        {U?<$l exercise={U.exercise}initialName={U.initialName}repo={Ve}dataImagesDir={z(t,"images/exercises")}locale={te}palette={Se}isLandscapeTablet={e}onDismiss={()=>Ie(null)}onSaved={async P=>{Ie(null),await Pt(ze,Ve),Xt({id:P.id,bodyPart:P.bodyPart.trim(),token:Date.now()})}}onDelete={async P=>{Ie(null),v||(Bn(P.id),await new Promise(F=>setTimeout(()=>F(),320))),await Ve.deleteExercise(P.id),Bn(null),await Pt(ze,Ve)}}/>:null}

        {}
        {O==="about"?<Cc locale={te}palette={Se}isLandscapeTablet={e}onDismiss={()=>_(null)}/>:O==="restore"?<Pc iCloudStatus={we}latestICloudExportedAt={Wt.lastICloudExportedAt}locale={te}palette={Se}isLandscapeTablet={e}onPickFile={Wt.onPickBackupFile}onPickICloud={Wt.onPickICloudBackup}onRestoreFile={Wt.onRestoreBackupFile}onDismiss={()=>{let P=Ga(Va(),o);P!==t?r(P):_(null)}}/>:O==="serverSettings"?<Dc initialUrl={Wt.serverUrl}initialToken={Re}locale={te}palette={Se}isLandscapeTablet={e}onTestConnection={Wt.onTestServerConnection}onCopyDiagnostics={Wt.onCopyServerDiagnostics}onSave={Wt.onSaveServerSettings}onDismiss={()=>_(null)}/>:null}
      </Fu>}(async()=>{try{await Qu.present({element:<Vp>
          {({size:e})=><Sh width={e.width}wide={e.width>e.height&&e.height>=G.tabletShortestSide}/>}
        </Vp>,modalPresentationStyle:"fullScreen"})}finally{Kp.exit()}})();
