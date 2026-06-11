import { PrismaClient, UserRole, PostStatus } from "@prisma/client"
import { PrismaLibSql } from "@prisma/adapter-libsql"

const SQLITE_URL = "file:./dev.db"
const adapter = new PrismaLibSql({
  url: SQLITE_URL,
})
const prisma = new PrismaClient({ adapter })

const TAGS = [
  { name: "AI工具", slug: "ai-tools" },
  { name: "效率工具", slug: "productivity" },
  { name: "开发者工具", slug: "dev-tools" },
  { name: "SaaS", slug: "saas" },
  { name: "Chrome插件", slug: "chrome-extension" },
  { name: "Prompt工具", slug: "prompt-tools" },
  { name: "自动化工具", slug: "automation" },
  { name: "数据分析", slug: "data-analytics" },
  { name: "营销工具", slug: "marketing" },
]

async function main() {
  console.log("Seeding database...")

  // Create tags
  for (const tag of TAGS) {
    await prisma.tag.upsert({
      where: { slug: tag.slug },
      update: {},
      create: tag,
    })
  }
  console.log(`Created ${TAGS.length} tags`)

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: "admin@indie-discover.com" },
    update: {},
    create: {
      name: "Admin",
      username: "admin",
      email: "admin@indie-discover.com",
      role: UserRole.ADMIN,
      bio: "平台管理员",
    },
  })
  console.log("Created admin user")

  // Create sample user
  const user = await prisma.user.upsert({
    where: { email: "dev@example.com" },
    update: {},
    create: {
      name: "独立开发者",
      username: "indie-dev",
      email: "dev@example.com",
      role: UserRole.USER,
      bio: "一个热爱创造的独立开发者",
    },
  })
  console.log("Created sample user")

  // Create sample products
  const samplePosts = [
    {
      title: "AI 写作助手",
      slug: "ai-writing-assistant",
      tagline: "用 AI 帮你高效完成中文写作",
      description: "一款面向中文用户的 AI 写作辅助工具，支持多种文体和场景。",
      websiteUrl: "https://example.com/ai-writer",
      authorId: user.id,
      status: PostStatus.PUBLISHED as PostStatus,
    },
    {
      title: "效率笔记",
      slug: "productivity-notes",
      tagline: "极简主义者的第二大脑",
      description: "支持 Markdown、双向链接、标签管理的轻量笔记工具。",
      websiteUrl: "https://example.com/notes",
      authorId: user.id,
      status: PostStatus.PUBLISHED as PostStatus,
    },
    {
      title: "自动化工作流",
      slug: "automation-workflow",
      tagline: "连接你的所有工具，自动化重复工作",
      description: "无代码自动化平台，支持 200+ 应用集成。",
      websiteUrl: "https://example.com/automation",
      authorId: admin.id,
      status: PostStatus.PUBLISHED as PostStatus,
    },
  ]

  for (const post of samplePosts) {
    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    })
  }
  console.log(`Created ${samplePosts.length} sample products`)

  console.log("Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => {
    prisma.$disconnect()
  })
