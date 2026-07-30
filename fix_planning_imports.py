import re

with open('src/pages/Planning.tsx', 'r') as f:
    content = f.read()

content = content.replace("import React, { useState, useEffect } from 'react';", "import React, { useState, useEffect, useMemo } from 'react';")

with open('src/pages/Planning.tsx', 'w') as f:
    f.write(content)
