/** The public address from SITE_URL. Unset or blank is none; anything that is not a web address stops the build. */
export function siteAddress(text: string | undefined): string | undefined {
  const address = text?.trim();
  if (!address) return undefined;
  if (!/^https?:\/\/[^\s/?#]+/i.test(address) || !URL.canParse(address)) {
    throw new Error(`SITE_URL must be a full web address such as https://example.org, not "${address}".`);
  }
  return address;
}
