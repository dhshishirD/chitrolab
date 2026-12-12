import { ASSET_LICENSES } from "@/config/licenses";
import { buildBaseMetadata } from "@/lib/seo/metadata";
import { SiteShell } from "@/components/layout/SiteShell";

export const metadata = buildBaseMetadata({
  locale: "bn",
  path: "/licenses",
  title: "ফন্ট, আইকন ও টেমপ্লেট লাইসেন্স রেকর্ড",
  description: "চিত্রল্যাবে ব্যবহৃত প্রতিটি ফন্ট, আইকন ও ওপেন-সোর্স লাইব্রেরির স্বচ্ছ লাইসেন্স তালিকা।",
});

export default function LicensesPage() {
  return (
    <SiteShell locale="bn" currentPath="/licenses">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        <header>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#18181b]">
            ফন্ট, আইকন ও অ্যাসেট লাইসেন্স রেকর্ড
          </h1>
          <p className="mt-2 text-sm text-[#52525b]">
            আমরা শুধু লাইসেন্স-নিরাপদ উন্মুক্ত ফন্ট (OFL), ওপেন-সোর্স লাইব্রেরি এবং নিজস্ব মৌলিক টেমপ্লেট ব্যবহার করি।
          </p>
        </header>

        <div className="studio-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf9f6] border-b border-[#e7e5e0] text-xs uppercase text-[#71717a]">
                <tr>
                  <th className="px-4 py-3 font-semibold">নাম</th>
                  <th className="px-4 py-3 font-semibold">ধরন</th>
                  <th className="px-4 py-3 font-semibold">নির্মাতা</th>
                  <th className="px-4 py-3 font-semibold">লাইসেন্স</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3f1ec]">
                {ASSET_LICENSES.map((item) => (
                  <tr key={item.id} className="hover:bg-[#faf9f6]/60">
                    <td className="px-4 py-3 font-medium text-[#18181b]">
                      <a
                        href={item.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0f766e] hover:underline"
                      >
                        {item.name}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-[#52525b] capitalize">{item.type}</td>
                    <td className="px-4 py-3 text-[#52525b]">{item.author}</td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#ecfdf5] text-[#065f46]">
                        {item.license}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
