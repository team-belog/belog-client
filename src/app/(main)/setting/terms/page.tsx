import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import {
  TERMS_ARTICLES,
  TERMS_CONTACT,
  TERMS_EFFECTIVE_DATE,
  type ListItem,
} from "./constants";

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

export default function TermsPage() {
  return (
    <main className="pt-[60px]">
      <BackHeader title="이용약관" />
      <Divider />
      <div className="px-4 py-[30px] pb-10 flex flex-col gap-4">
        {TERMS_ARTICLES.map((article) => (
          <section key={article.title}>
            <p className="font-pretendard text-[21px] font-bold leading-relaxed text-main-black mb-1">
              {article.title}
            </p>
            {article.intro && (
              <p className="pretendard-m-14 text-main-black leading-relaxed mb-1">
                {article.intro}
              </p>
            )}
            {article.items && (
              article.ordered ? (
                <ol className="list-decimal pl-5 flex flex-col gap-0.5">
                  {article.items.map((item, i) => (
                    <li key={i} className="pretendard-m-14 text-main-black leading-relaxed">
                      {renderItem(item)}
                    </li>
                  ))}
                </ol>
              ) : (
                <ul className="list-disc pl-5 flex flex-col gap-0.5">
                  {article.items.map((item, i) => (
                    <li key={i} className="pretendard-m-14 text-main-black leading-relaxed">
                      {renderItem(item)}
                    </li>
                  ))}
                </ul>
              )
            )}
            {article.note && (
              <p className="pretendard-m-14 text-main-black leading-relaxed mt-1">
                {article.note}
              </p>
            )}
          </section>
        ))}

        <section>
          <p className="font-pretendard text-[21px] font-bold leading-relaxed text-main-black mb-1">
            {TERMS_CONTACT.title}
          </p>
          <ul className="list-disc pl-5 flex flex-col gap-0.5">
            {TERMS_CONTACT.items.map((item, i) => (
              <li key={i} className="pretendard-m-14 text-main-black leading-relaxed">
                {renderItem(item)}
              </li>
            ))}
          </ul>
        </section>

        <p className="pretendard-m-14 text-main-black">{TERMS_EFFECTIVE_DATE}</p>
      </div>
    </main>
  );
}
