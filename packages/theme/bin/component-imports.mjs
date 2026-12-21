#!/usr/bin/env node
import manifest from '../catalog/manifest.json' with { type: 'json' };
import { printComponentImports } from './imports.mjs';

printComponentImports('s2g-component-imports', manifest.components);
