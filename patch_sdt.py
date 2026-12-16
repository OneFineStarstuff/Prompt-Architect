with open('src/pages/SDTStressDrills.tsx', 'r') as f:
    content = f.read()

content = content.replace("import { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert, Play, X, Activity } from 'lucide-react';", "import { Monitor, ChevronDown, ChevronRight, CheckCircle, ShieldAlert, Play, X, Activity, AlertTriangle, Lock } from 'lucide-react';")

with open('src/pages/SDTStressDrills.tsx', 'w') as f:
    f.write(content)
