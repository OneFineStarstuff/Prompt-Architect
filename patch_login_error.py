import re

with open("src/App.tsx", "r") as f:
    content = f.read()

find = """      } else if (error && error.code === "auth/popup-blocked") {
        errMsg = "The login popup was group-blocked by your browser. Please allow popups for this site, or open the app in a new tab.";
      } else if (error && error.message) {"""

repl = """      } else if (error && error.code === "auth/popup-blocked") {
        errMsg = "The login popup was group-blocked by your browser. Please allow popups for this site, or open the app in a new tab.";
      } else if (error && (error.code === "auth/network-request-failed" || error.message?.includes("network-request-failed"))) {
        errMsg = "Network connection to authentication server failed. If you are using Brave, an ad-blocker, or a browser that blocks cross-site tracking, the login iframe may be blocked. Please click 'Open App in New Tab' below to sign in.";
      } else if (error && error.message) {"""

content = content.replace(find, repl)
with open("src/App.tsx", "w") as f:
    f.write(content)
