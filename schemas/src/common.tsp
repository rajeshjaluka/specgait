import "@typespec/json-schema";

// Every model marked @extension("additionalProperties", false) refuses fields it does not list.
using JsonSchema;

/** SpecGait file and output formats, version 1. Source of truth (ADR-003). */
@jsonSchema
@id("urn:specgait:schema:v1")
namespace SpecGait.V1;

/** Prefix, then one to three numbers zero-padded to at least three digits: EP-001, ST-001-001, BA-001-001-001, EV-1000 */
@pattern("^[A-Z]{2,6}-[0-9]{3,}(-[0-9]{3,}){0,2}$")
scalar ArtifactId extends string;

/** A GitHub-style user name */
@pattern("^[A-Za-z0-9][A-Za-z0-9-]{0,38}$")
scalar Username extends string;

/** "sha256:" then 64 lowercase hex characters */
@pattern("^sha256:[0-9a-f]{64}$")
scalar Sha256 extends string;

/** Lowercase name such as "story" or "tech-lead" */
@pattern("^[a-z][a-z0-9-]*$")
scalar Name extends string;

@minValue(1)
scalar VersionNumber extends int32;

alias Status = "draft" | "proposed" | "approved" | "stale" | "superseded" | "parked";

alias LinkType = "derives_from" | "verifies" | "implements" | "supersedes" | "caused_by" | "governed_by" | "follows" | "affects" | "shares_cause";
