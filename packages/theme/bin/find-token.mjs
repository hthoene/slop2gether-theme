#!/usr/bin/env node
import { join } from 'node:path';
import manifest from '../catalog/manifest.json' with { type: 'json' };
import { findToken } from './search.mjs';

findToken('s2g-find-token', manifest.components, join(import.meta.dirname, '../catalog'));
