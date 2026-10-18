CREATE TABLE IF NOT EXISTS "github_repos" (
	"id" serial PRIMARY KEY NOT NULL,
	"github_id" bigint NOT NULL,
	"name" varchar(255) NOT NULL,
	"full_name" varchar(255) NOT NULL,
	"html_url" text NOT NULL,
	"homepage" text,
	"description" text,
	"language" varchar(100),
	"languages" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"topics" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"stars" integer DEFAULT 0 NOT NULL,
	"forks" integer DEFAULT 0 NOT NULL,
	"is_fork" boolean DEFAULT false NOT NULL,
	"is_archived" boolean DEFAULT false NOT NULL,
	"commit_count" integer DEFAULT 0 NOT NULL,
	"pushed_at" timestamp with time zone,
	"repo_created_at" timestamp with time zone,
	"missing" boolean DEFAULT false NOT NULL,
	"visible" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"custom_description" text,
	"order" integer DEFAULT 0 NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "github_repos_github_id_idx" ON "github_repos" USING btree ("github_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "github_repos_visible_idx" ON "github_repos" USING btree ("visible","order");