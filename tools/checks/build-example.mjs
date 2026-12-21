import ts from 'typescript';

const projects = ['packages/react', 'examples/newsletters'];
const host = ts.createSolutionBuilderHost();

// Always compare input contents, even if a restored build looks newer than the checkout.
// Keep the build info readable so the shared compiler can reuse incremental diagnostics.
host.getModifiedTime = (file) => {
  if (!ts.sys.fileExists(file)) return undefined;
  return file.endsWith('.tsbuildinfo') ? new Date(0) : new Date(1);
};

process.exitCode = ts.createSolutionBuilder(host, projects, {}).build();
