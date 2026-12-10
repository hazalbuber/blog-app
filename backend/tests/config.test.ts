import { describe, expect, test } from 'bun:test'

const config = await Bun.file(new URL('../src/config.json', import.meta.url)).json()

type Column = {
  name: string
  notNull?: boolean
  unique?: boolean
  validation?: { minLength?: number }
}
type Entity = {
  table_name: string
  is_public?: Record<string, boolean>
  indexes?: { columns: string[]; unique?: boolean }[]
  columns: Column[]
}

const entities = config.entities as Entity[]

function entity(name: string): Entity {
  const found = entities.find((e) => e.table_name === name)
  if (!found) throw new Error(`entity "${name}" not found in config.json`)
  return found
}

function column(entityName: string, columnName: string): Column {
  const found = entity(entityName).columns.find((c) => c.name === columnName)
  if (!found) throw new Error(`column "${entityName}.${columnName}" not found`)
  return found
}

type Assignment = { role: string; claims: string[]; scope?: string }
const assignments = config.authorization.seed
  .roleClaimAssignments as Assignment[]

describe('posts', () => {
  test('title is required and at least 3 characters', () => {
    const title = column('posts', 'title')
    expect(title.notNull).toBe(true)
    expect(title.validation?.minLength).toBe(3)
  })

  test('slug is unique', () => {
    expect(column('posts', 'slug').unique).toBe(true)
  })
})

describe('public access', () => {
  test('anonymous users can only read posts, comments and likes', () => {
    for (const name of ['posts', 'comments', 'likes']) {
      expect(entity(name).is_public).toEqual({ GET: true })
    }
  })

  test('register, login and CDN images are public', () => {
    expect(config.authorization.publicPaths).toEqual(
      expect.arrayContaining(['/auth/login', '/auth/register', 'GET /cdn/:id']),
    )
  })
})

describe('blog-user role', () => {
  test('write access to posts, comments and likes is limited to own rows', () => {
    const own = assignments.find((a) => a.claims.includes('delete.posts'))
    expect(own?.scope).toBe('user_id=self:id')
    expect(own?.claims).toEqual(
      expect.arrayContaining([
        'post.posts',
        'patch.posts',
        'delete.posts',
        'post.comments',
        'delete.comments',
        'post.likes',
        'delete.likes',
      ]),
    )
  })

  test('files are limited to the uploader', () => {
    const files = assignments.find((a) => a.claims.includes('post.files'))
    expect(files?.scope).toBe('uploaded_by=self:id')
  })
})
