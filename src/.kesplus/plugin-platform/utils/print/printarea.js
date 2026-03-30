export default class {
    constructor(option) {
        this.standards = {
            strict: "strict",
            loose: "loose",
            html5: "html5",
        };
        this.previewBody = null;
        this.close = null;
        this.previewBodyUtilPrintBtn = null;
        this.selectArray = []; // 存储select的
        this.counter = 0;
        this.settings = {
            standard: this.standards.html5,
        };
        Object.assign(this.settings, option);
        if (option.customHTML) {
            this.customHTML = option.customHTML
        }
        this.init();
    }

    init() {
        this.counter++;
        this.settings.id = `printArea_${this.counter}`;
        let url = "";
        if (this.settings.url && !this.settings.asyncUrl) {
            url = this.settings.url;
        }
        const _this = this;
        // 如果是异步的
        if (this.settings.asyncUrl) {
            _this.settings.asyncUrl((url) => {
                const PrintAreaWindow = _this.getPrintWindow(url); // 创建iframe
                if (_this.settings.preview) {
                    // 打开预览弹窗
                    _this.previewIfrmaeLoad();
                } else {
                    // 直接打印
                    _this.print(PrintAreaWindow);
                }
            }, _this.settings.vue);
            return;
        }
        const PrintAreaWindow = this.getPrintWindow(url); // 创建iframe

        if (!this.settings.url) {
            this.write(PrintAreaWindow.doc); // 写入内容
        }

        if (this.settings.preview) {
            // 打开预览弹窗
            this.previewIfrmaeLoad();
        } else {
            // 直接打印
            this.print(PrintAreaWindow);
        }
    }

    addEvent(element, type, callback) {
        if (element.addEventListener) {
            element.addEventListener(type, callback, false);
        } else if (element.attachEvent) {
            element.attachEvent(`on${type}`, callback);
        } else {
            element[`on${type}`] = callback;
        }
    }

    previewIfrmaeLoad() {
        const box = document.getElementById("vue-pirnt-nb-previewBox");

        if (box) {
            const _this = this;
            const iframe = box.querySelector("iframe");
            this.settings.previewBeforeOpenCallback?.();
            this.addEvent(iframe, "load", () => {
                _this.previewBoxShow();
                _this.removeCanvasImg();
                _this.settings.previewOpenCallback?.();
            });

            this.addEvent(
                box.querySelector(".previewBodyUtilPrintBtn"),
                "click",
                () => {
                    _this.settings.beforeOpenCallback?.();
                    _this.settings.openCallback?.();
                    iframe.contentWindow.print();
                    _this.settings.closeCallback?.();
                }
            );
        }
    }

    // 删除所有canva转换的图片
    removeCanvasImg() {
        const _this = this;
        try {
            if (_this.elsdom) {
                // 删除canva转变图片的dom节点
                const canvasList = _this.elsdom.querySelectorAll(".canvasImg");
                for (let i = 0; i < canvasList.length; i++) {
                    canvasList[i].remove();
                }
            }
        } catch (e) {
            console.error(e);
        }
    }

    print(ifrmae) {
        const _this = this;

        const iframe = document.getElementById(this.settings.id) || ifrmae.f;

        const iframeWin =
            document.getElementById(this.settings.id).contentWindow ||
            ifrmae.f.contentWindow;
        const _loaded = function () {
            iframeWin.focus();
            _this.settings.openCallback?.();
            iframeWin.print();
            iframe.remove(); // 删除ifrmae元素
            _this.settings.closeCallback?.();
            _this.removeCanvasImg();
        };
        _this.settings.beforeOpenCallback?.();
        _this.addEvent(iframe, "load", () => {
            _loaded();
        });
    }

    write(PADocument) {
        PADocument.open();
        this.settings.beforePADWrite?.(PADocument);
        PADocument.write(
            `${this.docType()}<html>${this.getTitle()}${this.getBody(this.customHTML())}</html>`
        );
        // window.open().document.write(   `${this.docType()}<html>${this.getTitle()}${this.getBody(this.customHTML())}</html>`)
        this.settings.afterPADWrite?.(PADocument);
        PADocument.close();
    }
    customHTML() {
        return ''
    }
    docType() {
        if (this.settings.standard === this.standards.html5) {
            return "<!DOCTYPE html>";
        }
        const transitional =
            this.settings.standard === this.standards.loose ? " Transitional" : "";
        const dtd =
            this.settings.standard === this.standards.loose ? "loose" : "strict";

        return `<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01${transitional}//EN" "http://www.w3.org/TR/html4/${dtd}.dtd">`;
    }

    getTitle() {
        let extraHead = "";
        let links = "";
        let style = "";
        if (this.settings.extraHead) {
            this.settings.extraHead.replace(/([^,]+)/g, (m) => {
                extraHead += m;
            });
        }
        // 复制所有link标签
        [].forEach.call(document.querySelectorAll("link"), (item) => {
            if (item.href.includes(".css")) {
                links += `<link type="text/css" rel="stylesheet" href="${item.href}" >`;
            }
        });
        // 循环获取style标签的样式
        const domStyle = document.styleSheets;
        if (domStyle && domStyle.length > 0) {
            for (let i = 0; i < domStyle.length; i++) {
                try {
                    if (domStyle[i].cssRules || domStyle[i].rules) {
                        const rules = domStyle[i].cssRules || domStyle[i].rules;
                        for (let b = 0; b < rules.length; b++) {
                            style += rules[b].cssText;
                        }
                    }
                } catch (e) {
                    console.error(domStyle[i].href + e);
                }
            }
        }

        if (this.settings.extraCss) {
            this.settings.extraCss.replace(/([^,\s]+)/g, (m) => {
                links += `<link type="text/css" rel="stylesheet" href="${m}">`;
            });
        }
        return `<head><title>${this.settings.popTitle ?? ''}</title>${extraHead}${links}<style type="text/css">${style} @media print {
          body{
            font-size:${this.settings.fontSize ?? 14}px
          }
          .page-break{
            page-break-before: always;
          }
          .avoid-page-break {
            page-break-after: avoid;
          }
        }</style></head>`;
    }

    getBody(htm = "") {
        let ids = this.settings.ids;
        let res = "";
        const doms = [];
        if (htm) {
            return `<body style="height: auto;zoom:${this.settings.zoom ?? 1}" class="print-area">${htm}</body>`;
        }
        if (typeof ids === "string") {
            ids = ids.replace(/#/g, "");
            this.elsdom = this.beforeHanler(document.getElementById(ids));
        } else if (Array.isArray(ids)) {
            ids.forEach((v) => {
                if (typeof v === "string") {
                    doms.push(document.getElementById(v.replace(/#/g, "")));
                } else if (v instanceof HTMLElement) {
                    doms.push(v);
                }
            });
            const div = document.createElement("div");
            div.id = "printApp";
            doms.forEach((dom) => {
                div.appendChild(dom.cloneNode(true));
            });

            this.elsdom = this.beforeHanler(div);
        }
        const ele = this.getFormData(this.elsdom);
        htm = ele.outerHTML;
        console.log(htm);
        res = `<body style="height: auto;zoom:${this.settings.zoom ?? 1}" class="print-area">${htm}</body>`;
        return res;
    }

    // 处理canva转成图片
    beforeHanler(elsdom) {
        const canvasList = elsdom?.querySelectorAll("canvas") || [];
        // canvas转换png图片
        for (let i = 0; i < canvasList.length; i++) {
            if (!canvasList[i].style.display) {
                const _parent = canvasList[i].parentNode;
                const _canvasUrl = canvasList[i].toDataURL("image/png");
                const _img = new Image();
                _img.className = "canvasImg";
                _img.style.display = "none";
                _img.src = _canvasUrl;
                _parent.appendChild(_img);
            }
        }
        return elsdom;
    }

    // 根据type去处理form表单
    getFormData(ele) {
        if (!ele) {
            const div = document.createElement("div");
            div.id = "printApp";
            return div;
        }
        const copy = ele.cloneNode(true);
        const copiedInputs = copy.querySelectorAll("input,select,textarea");
        const canvasImgList = copy.querySelectorAll(".canvasImg,canvas");
        let selectCount = -1;
        // 处理所有canvas
        for (let i = 0; i < canvasImgList.length; i++) {
            const _parent = canvasImgList[i].parentNode;
            const item = canvasImgList[i];
            // 删除克隆后的canvas节点
            if (item.tagName.toLowerCase() === "canvas") {
                _parent.removeChild(item);
            } else {
                item.style.display = "block";
            }
        }
        // 处理所有输入框
        for (let i = 0; i < copiedInputs.length; i++) {
            const item = copiedInputs[i];
            let typeInput = item.getAttribute("type");
            const copiedInput = copiedInputs[i];
            // 获取select标签
            if (!typeInput) {
                typeInput =
                    item.tagName === "SELECT"
                        ? "select"
                        : item.tagName === "TEXTAREA"
                            ? "textarea"
                            : "";
            }
            // 处理input框
            if (item.tagName === "INPUT") {
                // 除了单选框 多选框比较特别
                if (typeInput === "radio" || typeInput === "checkbox") {
                    if (item.checked) {
                        copiedInput.setAttribute("checked", item.checked);
                    }
                } else {
                    copiedInput.value = item.value;
                    copiedInput.setAttribute("value", item.value);
                }
                // 处理select
            } else if (typeInput === "select") {
                selectCount++;
                for (let b = 0; b < ele.querySelectorAll("select").length; b++) {
                    const select = ele.querySelectorAll("select")[b]; // 获取原始层每一个select
                    !select.getAttribute("newbs") && select.setAttribute("newbs", b); // 添加标识
                    if (select.getAttribute("newbs") == selectCount) {
                        const opSelectedIndex =
                            ele.querySelectorAll("select")[selectCount].selectedIndex;
                        item.options[opSelectedIndex]?.setAttribute("selected", true);
                    }
                }
                // 处理textarea
            } else {
                copiedInput.innerHTML = item.value;
                copiedInput.setAttribute("html", item.value);
            }
        }

        return copy;
    }

    getPrintWindow(url) {
        const f = this.Iframe(url);
        return {
            f,
            win: f.contentWindow || f,
            doc: f.doc,
        };
    }

    previewBoxShow() {
        const box = document.getElementById("vue-pirnt-nb-previewBox");
        if (box) {
            document.querySelector("html").setAttribute("style", "overflow: hidden");
            box.style.display = "block";
        }
    }

    previewBoxHide() {
        const box = document.getElementById("vue-pirnt-nb-previewBox");
        if (box) {
            document
                .querySelector("html")
                .setAttribute("style", "overflow: visible;");
            box.querySelector("iframe") && box.querySelector("iframe").remove();
            box.style.display = "none";
        }
    }

    previewBox() {
        const box = document.getElementById("vue-pirnt-nb-previewBox");
        const previewBodyClass = "previewBody";
        if (box) {
            box.querySelector("iframe") && box.querySelector("iframe").remove();
            return {
                close: box.querySelector(".previewClose"),
                previewBody: box.querySelector(`.${previewBodyClass}`),
            };
        }
        const previewContent = document.createElement("div");
        previewContent.setAttribute("id", "vue-pirnt-nb-previewBox");
        previewContent.setAttribute(
            "style",
            "position: fixed;top: 0px;left: 0px;width: 100%;height: 100%;background: white;display:none"
        );
        previewContent.style.zIndex = this.settings.zIndex;
        // 打印预览弹窗的header
        const previewHeader = document.createElement("div");
        previewHeader.setAttribute("class", "previewHeader");
        previewHeader.setAttribute("style", "padding: 5px 20px;");
        previewHeader.innerHTML = this.settings.previewTitle;
        previewContent.appendChild(previewHeader);
        // close关闭按钮
        this.close = document.createElement("div");
        const close = this.close;
        close.setAttribute("class", "previewClose");
        close.setAttribute(
            "style",
            "position: absolute;top: 5px;right: 20px;width: 25px;height: 20px;cursor: pointer;"
        );
        const closeBefore = document.createElement("div");
        const closeAfter = document.createElement("div");
        closeBefore.setAttribute("class", "closeBefore");
        closeBefore.setAttribute(
            "style",
            "position: absolute;width: 3px;height: 100%;background: #040404;transform: rotate(45deg); top: 0px;left: 50%;"
        );
        closeAfter.setAttribute("class", "closeAfter");
        closeAfter.setAttribute(
            "style",
            "position: absolute;width: 3px;height: 100%;background: #040404;transform: rotate(-45deg); top: 0px;left: 50%;"
        );
        close.appendChild(closeBefore);
        close.appendChild(closeAfter);
        previewHeader.appendChild(close);

        // 打印预览弹窗的body
        this.previewBody = document.createElement("div");
        const previewBody = this.previewBody;
        previewBody.setAttribute("class", previewBodyClass);
        previewBody.setAttribute(
            "style",
            "display: flex;flex-direction: column; height: 100%;"
        );
        previewContent.appendChild(previewBody);
        // 打印预览弹窗的body的工具栏
        const previewBodyUtil = document.createElement("div");
        previewBodyUtil.setAttribute("class", "previewBodyUtil");
        previewBodyUtil.setAttribute(
            "style",
            "height: 32px;background: #474747;position: relative;"
        );
        previewBody.appendChild(previewBodyUtil);
        // 打印的按钮
        this.previewBodyUtilPrintBtn = document.createElement("div");
        const previewBodyUtilPrintBtn = this.previewBodyUtilPrintBtn;
        previewBodyUtilPrintBtn.setAttribute("class", "previewBodyUtilPrintBtn");
        previewBodyUtilPrintBtn.innerHTML = this.settings.previewPrintBtnLabel;
        previewBodyUtilPrintBtn.setAttribute(
            "style",
            "position: absolute;padding: 2px 10px;margin-top: 3px;left: 24px;font-size: 14px;color: white;cursor: pointer;background-color: rgba(0,0,0,.12);background-image: linear-gradient(hsla(0,0%,100%,.05),hsla(0,0%,100%,0));background-clip: padding-box;border: 1px solid rgba(0,0,0,.35);border-color: rgba(0,0,0,.32) rgba(0,0,0,.38) rgba(0,0,0,.42);box-shadow: inset 0 1px 0 hsla(0,0%,100%,.05), inset 0 0 1px hsla(0,0%,100%,.15), 0 1px 0 hsla(0,0%,100%,.05);"
        );
        previewBodyUtil.appendChild(previewBodyUtilPrintBtn);

        // 添加整个预览到body
        document.body.appendChild(previewContent);

        return {
            close: this.close,
            previewBody: this.previewBody,
        };
    }

    iframeBox(frameId, url) {
        const iframe = document.createElement("iframe");
        iframe.style.border = "0px";
        iframe.style.position = "absolute";
        iframe.style.width = "0px";
        iframe.style.height = "0px";
        iframe.style.right = "0px";
        iframe.style.top = "0px";
        iframe.setAttribute("id", frameId);
        iframe.setAttribute("src", url);

        return iframe;
    }

    Iframe(url) {
        const frameId = this.settings.id;
        // 局部打印 用当前的时间做ifrmae的url
        url = !url ? new Date().getTime() : url;
        const _this = this;

        const iframe = this.iframeBox(frameId, url);
        // let that = this
        try {
            // 直接打印 不预览
            if (!this.settings.preview) {
                document.body.appendChild(iframe);
            } else {
                iframe.setAttribute("style", "border: 0px;flex: 1;");
                // 预览打印
                const previewBox = this.previewBox();
                const previewBody = previewBox.previewBody;
                const close = previewBox.close;
                // 添加ifrmae到预览弹窗
                previewBody.appendChild(iframe);
                this.addEvent(close, "click", () => {
                    _this.previewBoxHide();
                });
            }

            iframe.doc = null;
            iframe.doc = iframe.contentDocument
                ? iframe.contentDocument
                : iframe.contentWindow
                    ? iframe.contentWindow.document
                    : iframe.document;
        } catch (e) {
            throw new Error(`${e}. iframes may not be supported in this browser.`);
        }
        if (iframe.doc == null) {
            throw new Error("Cannot find document.");
        }

        return iframe;
    }
}
