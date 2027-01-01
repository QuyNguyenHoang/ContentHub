import { Fragment } from "react";
import { SHORTCUTS } from "../../../config/shortcuts";
import "./ShortcutList.css";

export default function ShortcutList() {
  return (
    <div className="ux-keys">
      {SHORTCUTS.map(({ title, items }) => (
        <section key={title}>
          <h3>{title}</h3>
          <dl>
            {items.map(({ keys, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {keys.map((key) => (
                    <Fragment key={key}>
                      <kbd>{key}</kbd>{" "}
                    </Fragment>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
