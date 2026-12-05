import { describe, it, expect } from "vitest";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { DOCS_03_INTERNAL } from "../support/internalDocuments";

/**
 * Gated Asset Exclusion & Build-Artifact Protection Test (Next.js Edition)
 *
 * Verifies fail-closed asset governance across:
 * 1. public/ tree via exact approved relative-path allowlist & SHA-256 digests
 * 2. production .next output (excluding dev/cache) including source maps
 */

describe("Gated Asset Exclusion & Next.js Build-Artifact Protection", () => {
  // Exact fail-closed allowlist of approved public/ relative paths -> SHA-256 digests
  const APPROVED_PUBLIC_ASSETS: Record<string, string> = {
    "assets/3 - ACM-W Code in Tandem - Event Report.pdf":
      "8449810ff5e3987bd64206e256f6bb432f661caa37769401326bdfaf7e2ce14e",
    "assets/SSN ACM-W Newsletter February 2026.pdf":
      "7ed057aebc18a189c70caba4b0e2ec419f99ab90e0ba0ecf5073d8daf7c22c17",
    "assets/SSN ACM-W Newsletter January 2026.pdf":
      "7ad69d054d76b886ff9acd3e43c3d3067f69e0c7c5e3099484eb80303d01fe32",
    "assets/SSN ACM-W Newsletter March 2026 (1).pdf":
      "13c9a6a8ecaaeb83d4d8f7e940899a2dbd007e1b117f1135337c5442e6e9d6b3",
    "assets/SSN ACM-W Newsletter September 2025.pdf":
      "b05a933f0a6df84fadce47f89fc541d39c6a958dc0f920dbfdc3a82046b55bd4",
    "assets/SSN ACM-W_December_2025.pdf":
      "56196dcdc7a24af5e0c5bd876c519dc7b40794821a48d5314885928c91114668",
    "assets/Womens-Day-Event-Report.pdf":
      "b4e985e0291fcaa17ac28fd94d933a523ce4575558e2c6a9d776b624ebd0efdf",
    "assets/pioneers/ada-lovelace.jpg":
      "29fc073ce78ba2e0697d18c65a33117ec682ce62d2ce3cf75385e9768dbcf2e6",
    "assets/pioneers/cutout/ada-lovelace-cutout.webp":
      "8b3df4e32134044d96ae547d5fb2e310cb76c0fdfb7d4aa5466f60dc0dc9da00",
    "assets/pioneers/cutout/fei-fei-li-cutout.webp":
      "a70407f23116d2be6b3abd639998edfcc52ccb23880ff6df43d36594c761a9dc",
    "assets/pioneers/cutout/grace-hopper-cutout.webp":
      "8951dc62e6f25435194b1bdfb6f1c650164fa18f68ca5ad2ed1fd17d0cfe1122",
    "assets/pioneers/cutout/katherine-johnson-cutout.webp":
      "b4cf39c4b163bf162919ab39b4f03c626fa410869c07c92d3be1b77e87f943cd",
    "assets/pioneers/cutout/margaret-hamilton-cutout.webp":
      "679621f9a118382114c622fbfbb29ad9c1a4d45fd3e5ce88b6c006318f802a55",
    "assets/pioneers/cutout/radia-perlman-cutout.webp":
      "e09216d67f651b3c6e21ffa5e966d785d57c7bf1a12dc5ac2246487974357e29",
    "assets/pioneers/fei-fei-li.jpg":
      "6c53b13a9147caf884ea019da1b1c72142e4b4795095aa00a67c8b01aa898fb7",
    "assets/pioneers/grace-hopper.jpg":
      "98ec27ea4c67d4400908769be4b308911a271b99d3e324966f8021fa2bb47727",
    "assets/pioneers/katherine-johnson.jpg":
      "e34b7cdb3bf305fc2e4681a86d48338908c3e19d00c930faa51e1c75c9c8dbd5",
    "assets/pioneers/margaret-hamilton.jpg":
      "d4ec25e423fcfd4b409e4380d172e1ca6dfa9ce6011627d08850655e2944fbac",
    "assets/pioneers/radia-perlman.jpg":
      "cd21d36ae93a1486331187aa13825c95682ba5d0b31f1b0e04fdd81470f9df43",
    "assets/pioneers/silhouette/ada-lovelace-silhouette.webp":
      "5acd4a2a236cb6392243af8d15c92885fb6950e3f9b630ce4547501c78031889",
    "assets/pioneers/silhouette/fei-fei-li-silhouette.webp":
      "2ee206cc88e8e7c50ca59fe889149b9beb82aa3ef2647e92754fc109512fb782",
    "assets/pioneers/silhouette/grace-hopper-silhouette.webp":
      "4e78762e4d7838a7edd0a755057f03738608e52fa8b99fcc00cd06de39e27159",
    "assets/pioneers/silhouette/katherine-johnson-silhouette.webp":
      "53cb952367a9b811cafa19d189a1b03a666d0a2d190dee53a1ee01445cc48a6c",
    "assets/pioneers/silhouette/margaret-hamilton-silhouette.webp":
      "85b1f3938316e88a8e008f98abac7269beae165d05091e9a39a5cb4a4787963e",
    "assets/pioneers/silhouette/radia-perlman-silhouette.webp":
      "2cd224c0977666ad99abc747e0005195134b6852df8cb1051c0fb722e6592443",
  };

  // Gated files from content ledger (verified absent across build artifacts & bundles)
  const GATED_FILENAMES = [
    // 7 Executive Student Officer Portraits (OFF-02 through OFF-08)
    "Ankitha -2024.jpeg",
    "Akshayalakshmi S -2024.jpg",
    "Oviasree Sampath -2024.jpg",
    "Ananya -2024.jpeg",
    "AnnMariaThomas -2024.jpeg",
    "GKavinRajan-2024.jpeg",
    "RethanyaP-2024.jpeg",

    // 12 Minor Student School Outreach Photographs (OUTR-04-C2, OUTR-05-C2)
    "csp1.jpeg",
    "csp2.jpeg",
    "csp3.jpeg",
    "csp4.jpeg",
    "csp5.jpeg",
    "csp6.jpeg",
    "cspfeb1.jpg",
    "cspfeb2.jpg",
    "cspfeb3.jpg",
    "cspfeb4.jpg",
    "cspfeb5.jpg",
    "cspfeb6.jpg",

    // 2 YŪGO'26 Winner Showcase Photographs (EVNT-01-C3)
    "yugo_winner1.jpeg",
    "yugo_winner2.jpeg",

    // 1 Signed Chapter Executive Roster PDF (DOCS-03)
    DOCS_03_INTERNAL.fileName,

    // 1 Physical Byte-Duplicate of csp2.jpeg
    "placeholder.jpeg",

    // Additional quarantined unverified/unlicensed media
    "PMirunalini.jpeg",
    "ACMctFinal.mov",
    "ACMctFinal.mp4",
  ];

  const projectRoot = process.cwd();
  const publicDir = path.resolve(projectRoot, "public");
  const publicAssetsDir = path.resolve(projectRoot, "public/assets");
  const nextDir = path.resolve(projectRoot, ".next");

  /**
   * Recursively collect all file paths under a directory.
   */
  function getAllFiles(dirPath: string): string[] {
    let files: string[] = [];
    if (!fs.existsSync(dirPath)) return files;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        files = files.concat(getAllFiles(fullPath));
      } else {
        files.push(fullPath);
      }
    }
    return files;
  }

  function getProductionBuildFiles(): string[] {
    const rootFiles = fs.readdirSync(nextDir, { withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(nextDir, entry.name));
    const productionDirectories = ["server", "static", "standalone"];
    return rootFiles.concat(
      ...productionDirectories.map((directory) => getAllFiles(path.join(nextDir, directory))),
    );
  }

  it("enforces an exact allowlist and SHA-256 integrity across the entire public/ tree", () => {
    // Fail closed if expected directories are missing
    expect(
      fs.existsSync(publicDir),
      "SECURITY CHECK FAILED: public/ directory does not exist!"
    ).toBe(true);

    expect(
      fs.existsSync(publicAssetsDir),
      "SECURITY CHECK FAILED: public/assets directory does not exist!"
    ).toBe(true);

    const allPublicFiles = getAllFiles(publicDir);
    expect(allPublicFiles.length).toBeGreaterThan(0);

    const actualRelativePaths = allPublicFiles
      .map((filePath) => path.relative(publicDir, filePath).split(path.sep).join("/"))
      .sort();
    const expectedRelativePaths = Object.keys(APPROVED_PUBLIC_ASSETS).sort();

    // Reject both unexpected unapproved files and missing approved files
    expect(actualRelativePaths).toEqual(expectedRelativePaths);

    for (const filePath of allPublicFiles) {
      const relPath = path.relative(publicDir, filePath).split(path.sep).join("/");
      const actualSha256 = crypto
        .createHash("sha256")
        .update(fs.readFileSync(filePath))
        .digest("hex");

      expect(
        actualSha256,
        `INTEGRITY CHECK FAILED: Digest mismatch for approved asset "${relPath}"`
      ).toBe(APPROVED_PUBLIC_ASSETS[relPath]);
    }
  });

  it("verifies production build output exists and contains zero gated assets", () => {
    expect(
      fs.existsSync(path.join(nextDir, "BUILD_ID")) && fs.existsSync(path.join(nextDir, "server")),
      "SECURITY CHECK FAILED: production build output is missing! Run 'npm run build' before running gated asset verification."
    ).toBe(true);

    const productionFiles = getProductionBuildFiles();
    expect(productionFiles.length).toBeGreaterThan(0);

    for (const filePath of productionFiles) {
      const baseName = path.basename(filePath);
      for (const gated of GATED_FILENAMES) {
        expect(
          baseName.toLowerCase() === gated.toLowerCase(),
          `SECURITY VIOLATION: Gated asset "${gated}" leaked into production output at "${filePath}"!`
        ).toBe(false);
      }
    }
  });

  it("scans production manifests, bundles, route output, and source maps for gated references", () => {
    expect(
      fs.existsSync(path.join(nextDir, "BUILD_ID")) && fs.existsSync(path.join(nextDir, "server")),
      "SECURITY CHECK FAILED: production build output is missing! Run 'npm run build' before running gated asset verification."
    ).toBe(true);

    const productionFiles = getProductionBuildFiles();
    // Source maps are included because they can embed original source text.
    const scannedExtensions = [
      ".html",
      ".js",
      ".mjs",
      ".cjs",
      ".css",
      ".json",
      ".txt",
      ".rsc",
      ".map",
    ];

    const textFiles = productionFiles.filter((fp) =>
      scannedExtensions.some((ext) => fp.toLowerCase().endsWith(ext))
    );

    expect(textFiles.length).toBeGreaterThan(0);

    for (const filePath of textFiles) {
      const content = fs.readFileSync(filePath, "utf-8");
      for (const metadata of [
        DOCS_03_INTERNAL.id,
        DOCS_03_INTERNAL.title,
        DOCS_03_INTERNAL.description,
      ]) {
        expect(
          content.includes(metadata),
          `SECURITY VIOLATION: Internal DOCS-03 metadata "${metadata}" leaked into production artifact at "${filePath}"!`
        ).toBe(false);
      }

      for (const filename of GATED_FILENAMES) {
        const encoded = encodeURIComponent(filename);
        expect(
          content.includes(filename),
          `SECURITY VIOLATION: Reference to gated asset "${filename}" leaked into build artifact at "${filePath}"!`
        ).toBe(false);

        if (encoded !== filename) {
          expect(
            content.includes(encoded),
            `SECURITY VIOLATION: URL-encoded reference to gated asset "${encoded}" leaked into build artifact at "${filePath}"!`
          ).toBe(false);
        }
      }
    }
  });
});
