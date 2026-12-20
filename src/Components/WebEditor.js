import React, { useState, useEffect, useMemo } from "react";
import { Row, Col, Container } from "react-bootstrap";
import Editor from "./WebEditor/Editor";
import Footer from "./Footer";
import { useLocalStorage } from "../Hooks/LocalStorage";
import "bootstrap/dist/css/bootstrap.min.css";
import "../App.css";

function LaunguageManager() {
  const getBlobURL = (code, type) => {
    const blob = new Blob([code], { type });
    return URL.createObjectURL(blob);
  };

  const htmlDefault = `<h2>Hello User</h2>`;

  const cssDefault = `body{
  text-align:center;
}`;

  const [htmlVal, updateHtmlStrorage] = useLocalStorage("html", htmlDefault);
  const [cssVal, updateCssStrorage] = useLocalStorage("css", cssDefault);
  const [jsVal, updateJsStrorage] = useLocalStorage("js", "");

  const [html, updateHtml] = useState(htmlVal);
  const [css, updateCss] = useState(cssVal);
  const [js, updateJs] = useState(jsVal);

  // Memoized so a Blob URL is only (re)created when its source actually
  // changes, not on every render.
  const cssURL = useMemo(() => getBlobURL(css, "text/css"), [css]);
  const jsURL = useMemo(() => getBlobURL(js, "text/javascript"), [js]);

  // Each getBlobURL() call allocates a new object: URL.createObjectURL()
  // pins a Blob in memory until it is explicitly revoked. The previous
  // version created one on every keystroke and never revoked the old one,
  // leaking a Blob per keystroke for the life of the tab. Revoking the
  // previous URL whenever a new one replaces it keeps memory bounded.
  useEffect(() => {
    return () => {
      URL.revokeObjectURL(cssURL);
      URL.revokeObjectURL(jsURL);
    };
  }, [cssURL, jsURL]);

  const srcDoc = `
      <!DOCTYPE html>
      <html>
      <head>
      ${css && `<link rel="stylesheet" type="text/css" href="${cssURL}" />`}
      <script src="https://code.jquery.com/jquery-3.5.1.min.js"
      integrity="sha256-9/aliU8dGd2tb6OSsuzixeV4y/faTqgFtohetphbbj0=" crossorigin="anonymous"></script>
      </head>
        <body>${html}
        ${js && `<script src="${jsURL}"></script>`}
        </body>
      </html>`;

  // Persist to localStorage on a 500ms debounce instead of on every
  // keystroke. (The previous setTimeout here had an empty callback, so it
  // never actually delayed anything — every keystroke triggered 3
  // synchronous localStorage writes.) Debouncing cuts writes from O(keystrokes)
  // to roughly O(pauses-in-typing), which matters for battery/CPU use on
  // mobile and for any device with slower storage.
  useEffect(() => {
    const persist = setTimeout(() => {
      updateHtmlStrorage(html);
      updateCssStrorage(css);
      updateJsStrorage(js);
    }, 500);
    return () => clearTimeout(persist);
  }, [html, css, js]);

  return (
    <div>
      <Container fluid={true} className="pane pane-top">
        <Row noGutters={true}>
          <Col md={4} className="editor-lang">
            <div className="editor-text">
              <i className="fab fa-html5"> </i> Html
            </div>
            <Editor
              launguage="xml"
              value={html}
              onChange={(newVal) => {
                updateHtml(newVal);
              }}
            />
          </Col>

          <Col md={4} className="editor-lang">
            <div className="editor-text">
              <i className="fab fa-css3-alt"></i> Css
            </div>
            <Editor
              launguage="css"
              value={css}
              onChange={(newVal) => {
                updateCss(newVal);
              }}
            />
          </Col>

          <Col md={4} className="editor-lang">
            <div className="editor-text">
              <i className="fab fa-js-square"></i> Js
            </div>
            <Editor
              launguage="javascript"
              value={js}
              onChange={(newVal) => {
                updateJs(newVal);
              }}
            />
          </Col>
        </Row>
      </Container>

      <Container fluid={true} className="pane pane-bottom">
        <Row noGutters={true}>
          <iframe
            srcDoc={srcDoc}
            className="output-pane"
            allowFullScreen
          ></iframe>
        </Row>
      </Container>

      <Footer />
    </div>
  );
}

export default LaunguageManager;
