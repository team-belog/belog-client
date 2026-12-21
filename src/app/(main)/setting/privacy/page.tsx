import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import { PRIVACY_SECTIONS, PRIVACY_EFFECTIVE_DATE, type ListItem } from "./constants";

function renderItem(item: ListItem) {
  if (typeof item === "string") return item;
  return item.map((part, i) =>
    typeof part === "string" ? (
      part
    ) : (
      <a key={i} href={part.href} className="underline break-all">
        {part.text}
      </a>
    )
  );
}

export default function PrivacyPage() {
  return (
    <main className="pt-[60px]">
      <BackHeader title="개인정보 처리방침" />
      <Divider />
      <div className="py-[30px] px-4 flex flex-col gap-4">
        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.title}>
            <p className="pretendard-m-14 text-main-black mb-1">{section.title}</p>
            {section.intro && (
              <p className="pretendard-m-14 text-main-black leading-relaxed mb-1">
                {section.intro}
              </p>
            )}
            {section.items && (
              <ul className="list-disc pl-5 flex flex-col gap-0.5">
                {section.items.map((item, i) => (
                  <li key={i} className="pretendard-m-14 text-main-black leading-relaxed">
                    {renderItem(item)}
                  </li>
                ))}
              </ul>
            )}
            {section.note && (
              <p className="pretendard-m-14 text-main-black leading-relaxed mt-1">
                {section.note}
              </p>
            )}
          </section>
        ))}
        <p className="pretendard-m-14 text-main-black">{PRIVACY_EFFECTIVE_DATE}</p>
      </div>
    </main>
  );
}
