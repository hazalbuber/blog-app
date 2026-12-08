import { createNucleusServer } from 'nucleus-core-ts/server'

async function main() {
  await createNucleusServer({
    config: {
      options: './src/config.json',
      schema: './src/drizzle/schema.ts',
      relations: './src/drizzle/relations.ts',
      swagger: { path: '/docs' },
    },
    port: Number(process.env.PORT) || 4000,
    // Your own routes go here, as groups: { prefix: '/x', routes: [ … ] }.
    // Declare them with `defineRoute` from 'nucleus-core-ts/server'.
    routes: [],
  })

  const port = process.env.PORT || 4000
  console.log(`🚀 ${process.env.APP_ID || 'nucleus'} on http://localhost:${port}`)
  console.log(`📚 API docs at http://localhost:${port}/docs`)
}

main()
