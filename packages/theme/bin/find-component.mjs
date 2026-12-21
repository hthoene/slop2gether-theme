#!/usr/bin/env node
import { join, relative } from 'node:path';
import { cwd } from 'node:process';
import manifest from '../catalog/manifest.json' with { type: 'json' };
import { findComponent } from './search.mjs';

const catalog = relative(cwd(), join(import.meta.dirname, '../catalog'));
findComponent('s2g-find-component', manifest.components, catalog);
