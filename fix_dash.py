import sys, re

content = open('src/components/AIGovernanceDashboard.tsx').read()

content = content.replace("`[${l.timestamp}] [${l.type}] ${l.message}`", "`[${l.timestamp}] [${l.changeType}] ${l.commitMessage}`")
content = content.replace("log.type === 'VIOLATION'", "log.changeType === 'DELETE'")
content = content.replace("log.type === 'VALIDATION_PASS'", "log.changeType === 'CREATE'")
content = content.replace("log.type === 'SIMULATION'", "log.changeType === 'ACTIVATE'")
content = content.replace("log.type === 'HOT_PATCH'", "log.changeType === 'UPDATE'")
content = content.replace("{log.type}</span>", "{log.changeType}</span>")
content = content.replace("{log.message}</span>", "{log.commitMessage}</span>")

open('src/components/AIGovernanceDashboard.tsx', 'w').write(content)
print('Done')
