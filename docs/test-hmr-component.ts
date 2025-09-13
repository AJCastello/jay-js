import { State } from "@jay-js/system";
import { Base } from "@jay-js/elements";

export const TestHMRComponent = () => {
  const count = State(0);
  const message = State("🚀 HMR is WORKING! Jay JS rocks!");
  
  return Base({
    tag: "div",
    style: {
      padding: "24px",
      margin: "20px",
      border: "2px solid #007acc",
      borderRadius: "12px",
      background: "linear-gradient(135deg, #f0f8ff, #e6f3ff)",
      maxWidth: "500px",
      boxShadow: "0 4px 12px rgba(0, 122, 204, 0.1)"
    },
    children: [
      Base({
        tag: "h2",
        children: [message.get()],
        style: {
          color: "#007acc",
          margin: "0 0 16px 0",
          fontSize: "1.5rem",
          fontWeight: "600"
        }
      }),
      Base({
        tag: "p",
        children: [`Current count: ${count.get()}`],
        style: {
          fontSize: "1.25rem",
          margin: "16px 0",
          color: "#333",
          fontWeight: "500"
        }
      }),
      Base({
        tag: "div",
        style: {
          display: "flex",
          gap: "12px",
          flexWrap: "wrap"
        },
        children: [
          Base({
            tag: "button",
            children: ["🚀 Add More!"],
            style: {
              padding: "12px 24px",
              background: "linear-gradient(135deg, #00cc66, #009944)",
              color: "white",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: "700",
              transition: "all 0.3s ease",
              boxShadow: "0 2px 8px rgba(0, 204, 102, 0.3)"
            },
            onclick: () => {
              count.set(count.get() + 1);
              console.log("[HMR Test] Count incremented to:", count.get());
            },
            onmouseenter: (e: MouseEvent) => {
              const target = e.target as HTMLElement;
              target.style.transform = "translateY(-2px)";
              target.style.boxShadow = "0 6px 20px rgba(0, 122, 204, 0.3)";
            },
            onmouseleave: (e: MouseEvent) => {
              const target = e.target as HTMLElement;
              target.style.transform = "translateY(0)";
              target.style.boxShadow = "none";
            }
          }),
          Base({
            tag: "button",
            children: ["➖ Decrement"],
            style: {
              padding: "10px 20px",
              background: "linear-gradient(135deg, #cc3300, #b32d00)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "all 0.2s ease"
            },
            onclick: () => {
              count.set(count.get() - 1);
              console.log("[HMR Test] Count decremented to:", count.get());
            }
          }),
          Base({
            tag: "button",
            children: ["🔄 Reset"],
            style: {
              padding: "10px 20px",
              background: "linear-gradient(135deg, #666, #555)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600",
              transition: "all 0.2s ease"
            },
            onclick: () => {
              count.set(0);
              message.set("🔄 Counter reset! HMR is working!");
              setTimeout(() => message.set("🔥 Testing HMR with Jay JS!"), 2000);
              console.log("[HMR Test] Counter reset");
            }
          })
        ]
      }),
      Base({
        tag: "div",
        style: {
          marginTop: "20px",
          padding: "16px",
          background: "rgba(255, 255, 255, 0.8)",
          borderRadius: "8px",
          border: "1px solid #ddd"
        },
        children: [
          Base({
            tag: "label",
            children: ["✍️ Update message: "],
            style: {
              fontWeight: "600",
              display: "block",
              marginBottom: "8px",
              color: "#555"
            }
          }),
          Base({
            tag: "input",
            type: "text",
            value: message.get(),
            style: {
              width: "100%",
              padding: "12px",
              border: "2px solid #ddd",
              borderRadius: "6px",
              boxSizing: "border-box",
              fontSize: "1rem",
              transition: "border-color 0.2s ease"
            },
            oninput: (e: Event) => {
              const target = e.target as HTMLInputElement;
              message.set(target.value);
              console.log("[HMR Test] Message changed to:", target.value);
            },
            onfocus: (e: FocusEvent) => {
              const target = e.target as HTMLInputElement;
              target.style.borderColor = "#007acc";
            },
            onblur: (e: FocusEvent) => {
              const target = e.target as HTMLInputElement;
              target.style.borderColor = "#ddd";
            }
          })
        ]
      }),
      Base({
        tag: "div",
        style: {
          marginTop: "16px",
          padding: "12px",
          background: "rgba(0, 122, 204, 0.1)",
          borderRadius: "6px",
          fontSize: "0.9rem",
          color: "#666"
        },
        children: ["🎯 HMR IS WORKING! Notice how your button clicks and input text stay the same when this file updates!"]
      })
    ],
    onmount: () => {
      console.log("🎯 [HMR Test] Component mounted!");
      
      // Add state effect listeners  
      count.effects.set('hmr-counter', () => {
        console.log(`📊 [HMR Test] Count state changed to: ${count.get()}`);
      });
      
      message.effects.set('hmr-message', () => {
        console.log(`💬 [HMR Test] Message state changed to: ${message.get()}`);
      });
    },
    onunmount: () => {
      console.log("🏃 [HMR Test] Component unmounted (HMR replacement)");
    }
  });
};

export default TestHMRComponent;