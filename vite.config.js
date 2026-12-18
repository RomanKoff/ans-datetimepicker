import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
    build: {
        lib: {
            entry: resolve(__dirname, 'src/index.js'),
            name: 'AnsDateTimePicker',
            formats: ['es', 'umd'],
            fileName: (format) => (format === 'es' ? 'ans-datetimepicker.js' : 'ans-datetimepicker.umd.cjs')
        },
        sourcemap: true,
        rollupOptions: {
            output: {
                assetFileNames: (assetInfo) => {
                    const name = assetInfo.names?.[0] ?? '';
                    if (name.endsWith('.css')) {
                        return 'ans-datetimepicker.min.css';
                    }
                    return '[name][extname]';
                }
            }
        }
    }
});
