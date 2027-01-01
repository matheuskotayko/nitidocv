import type {
  Education,
  Experience,
  Language,
  Project,
  ProjectLink,
  ResumeData,
  SkillGroup,
} from "../model/types.js";
import { escapeHtml, renderLink } from "./html.js";

/** One line of an item. A blank value prints nothing, not even its label. */
function renderLine(className: string, text: string, label = ""): string {
  if (!text.trim()) return "";
  return `<div class="${className}">${label}${escapeHtml(text)}</div>`;
}

/** Drops the items whose every part is blank, so an unused form row leaves no trace. */
function renderItems(items: string[][]): string {
  return items
    .map((parts) => parts.filter(Boolean).join("\n"))
    .filter(Boolean)
    .map((content) => `<div class="item">\n${content}\n</div>`)
    .join("\n");
}

function renderItemHeader(details: string[], aside: string): string {
  const left = details.filter(Boolean).join("\n");
  if (!left && !aside) return "";
  return `<div class="item-header">\n<div>${left}</div>\n${aside}\n</div>`;
}

/** One line per group: the name of the group and then its skills. */
export function renderSkillsHtml(skills: SkillGroup[]): string {
  return skills
    .map(({ group, items }) => {
      const list = escapeHtml(items.filter((item) => item.trim()).join(", "));
      const name = escapeHtml(group.trim());
      return [name && `<strong>${name}${list && ":"}</strong>`, list]
        .filter(Boolean)
        .join(" ");
    })
    .filter(Boolean)
    .map((line) => `<div class="skill">${line}</div>`)
    .join("\n");
}

export function renderBulletsHtml(bullets: string[]): string {
  const lines = bullets
    .filter((bullet) => bullet.trim())
    .map((bullet) => `<li>${escapeHtml(bullet)}</li>`)
    .join("");
  return lines && `<ul class="bullets">${lines}</ul>`;
}

function renderProjectLinksHtml(links: ProjectLink[]): string {
  const lines = links
    .filter(({ label, url }) => label.trim() || url.trim())
    .map(({ label, url }) => {
      const text = [
        escapeHtml(label.trim()),
        url.trim() && renderLink(url),
      ].filter(Boolean);
      return `<li>${text.join(": ")}</li>`;
    })
    .join("");
  return lines && `<ul class="bullets">${lines}</ul>`;
}

export function renderProjectsHtml(
  projects: Project[],
  stackLabel: string,
): string {
  return renderItems(
    projects.map((project) => [
      renderLine("item-title", project.title),
      renderLine("tech-line", project.stack, stackLabel),
      renderBulletsHtml(project.bullets),
      renderProjectLinksHtml(project.links ?? []),
    ]),
  );
}

export function renderExperienceHtml(exps: Experience[]): string {
  return renderItems(
    exps.map(({ role, company, date, bullets }) => [
      renderItemHeader(
        [renderLine("item-title", role), renderLine("item-subtitle", company)],
        renderLine("item-date", date),
      ),
      renderBulletsHtml(bullets),
    ]),
  );
}

export function renderEducationHtml(eds: Education[]): string {
  return renderItems(
    eds.map(({ title, subtitle, date }) => [
      renderItemHeader(
        [
          renderLine("item-title", title),
          renderLine("item-subtitle", subtitle),
        ],
        renderLine("item-date", date),
      ),
    ]),
  );
}

export function renderLanguagesHtml(langs: Language[]): string {
  return renderItems(
    langs.map(({ name, level, note }) => {
      const title = [name, level].filter((text) => text.trim()).join(" — ");
      return [
        renderItemHeader(
          [renderLine("item-title", title)],
          renderLine("item-date", note),
        ),
      ];
    }),
  );
}

/** A phone may be typed in any format. The link keeps only what a phone can dial. */
function renderPhone(text: string, number: string): string {
  const dialable = number.replace(/(?!^\+)\D/g, "");
  if (!/\d/.test(dialable)) return escapeHtml(text);
  return `<a href="tel:${dialable}">${escapeHtml(text)}</a>`;
}

/** A link without the protocol, which only takes room on paper. */
const renderSite = (url: string): string =>
  url.trim() && renderLink(url, url.replace(/^https?:\/\//, ""));

/**
 * Everything to reach the person, in one line that breaks where it has to.
 *
 * @example renderContactHtml(resume) // "<a …>ana@example.com</a> · Recife"
 */
export function renderContactHtml(data: ResumeData): string {
  const email = escapeHtml(data.email.trim());
  const phone = data.phone_display.trim() || data.phone_e164.trim();
  return [
    email && `<a href="mailto:${email}">${email}</a>`,
    phone && renderPhone(phone, data.phone_e164.trim() || phone),
    escapeHtml(data.location.trim()),
    ...[data.linkedin_url, data.github_url, data.website_url].map(renderSite),
  ]
    .filter(Boolean)
    .join(" · ");
}

export function renderSummaryHtml(summary: string): string {
  return summary.trim() && `<p class="summary">${escapeHtml(summary)}</p>`;
}
