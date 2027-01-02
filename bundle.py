from pathlib import Path
import re,sys
d=Path(sys.argv[1])
Path(sys.argv[2]).parent.mkdir(parents=True,exist_ok=True)
def code(path):
 return re.sub(r'^import .*$', '', (d/path).read_text(),flags=re.M).replace('export ','') if path!='worker.mjs' else re.sub(r'^import .*$','',(d/path).read_text(),flags=re.M)
def wrap(names,body):
 return 'const {'+names.replace('reportsReady:ready','reportsReady')+'}=(()=>{\n'+body+'\nreturn {'+names+'}\n})();\n'
a=wrap('deadlineTime,alertsOn,dispatchAlerts,queueHealth,enqueue',code('reports/alerts.mjs')+'\n')
b=wrap('reportCommand,reportReply',code('reports/discord.mjs')+'\n')
c=wrap('reportsReady:ready,ingest,expireReports,confirmReports,reportCommand,reportReply'+(',decryptRows,reasons' if 'import {decryptRows' in (d/'worker.mjs').read_text() else ''),code('reports/store.mjs')+'\n'+b+'\n')
Path(sys.argv[2]).write_text(a+c+wrap('strictDeadline,deadlineReminder,snooze,followupControl,appendFollowups,markFollowups',code('reports/followups.mjs'))+wrap('deskCommand,deskReply',code('reports/actions.mjs'))+wrap('weekTick,recordWindow,weekView,weekSummary',code('reports/week.mjs'))+wrap('selectEvidence',code('reports/select.mjs'))+wrap('rank,openProfile,coachIntent,coachReply,profileReply,chatPreferences',code('reports/coach.mjs'))+wrap('internshipSignal,opportunityView,opportunityReply',code('reports/opportunities.mjs'))+wrap('dashboardPage',code('reports/screen.mjs'))+wrap('dashboardCommand,dashboardFetch',code('reports/dashboard.mjs'))+code('worker.mjs'))
