import re
with open('src/pages/SystemicRiskTelemetry.tsx', 'r') as f:
    content = f.read()

content = content.replace('''          </div>
        </div>
          </div>
        </div>
        {/* EWI */}''', '''          </div>
        </div>
        {/* EWI */}''')

with open('src/pages/SystemicRiskTelemetry.tsx', 'w') as f:
    f.write(content)
