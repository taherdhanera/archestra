ALTER TABLE "limits" ADD COLUMN "cleanup_interval" varchar DEFAULT '1h' NOT NULL;--> statement-breakpoint
UPDATE "limits" AS l
SET "cleanup_interval" = COALESCE(o."limit_cleanup_interval", '1h')
FROM "organization" AS o
WHERE
  (l."entity_type" = 'organization' AND l."entity_id" = o."id")
  OR (
    l."entity_type" = 'team'
    AND EXISTS (
      SELECT 1 FROM "team" AS t
      WHERE t."id" = l."entity_id"
        AND t."organization_id" = o."id"
    )
  )
  OR (
    l."entity_type" = 'agent'
    AND EXISTS (
      SELECT 1 FROM "agents" AS a
      WHERE a."id"::text = l."entity_id"
        AND a."organization_id" = o."id"
    )
  )
  OR (
    l."entity_type" = 'user'
    AND EXISTS (
      SELECT 1 FROM "member" AS m
      WHERE m."user_id" = l."entity_id"
        AND m."organization_id" = o."id"
    )
  )
  OR (
    l."entity_type" = 'virtual_key'
    AND EXISTS (
      SELECT 1 FROM "virtual_api_keys" AS vk
      WHERE vk."id"::text = l."entity_id"
        AND vk."organization_id" = o."id"
    )
  );--> statement-breakpoint
ALTER TABLE "limits" ADD COLUMN "is_default_user_limit" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "organization" ADD COLUMN "default_user_limit_value" integer;--> statement-breakpoint
ALTER TABLE "organization" ADD COLUMN "default_user_limit_model" jsonb;--> statement-breakpoint
ALTER TABLE "organization" ADD COLUMN "default_user_limit_cleanup_interval" varchar DEFAULT '1h';
