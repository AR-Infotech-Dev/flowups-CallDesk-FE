import ModuleFlyoutIllustration from "@components/ui/ModuleFlyoutIllustration";
import { useMemo, useRef, useState } from "react";
import { Download, FileSpreadsheet, Upload, X } from "lucide-react";
import { toast } from "react-toastify";
import ActionButton from "../../../components/ui/ActionButton";
import FlyoutPanel from "../../../components/ui/FlyoutPanel";
import Spinner from "../../../components/ui/Spinner";
import { downloadBlobResponse } from "../../../utils/download.utils";
import { downloadCustomerImportTemplate, getCustomerProductOptions, importCustomerWorkbook } from "../data/customers.service";
import { convertLegacyWorkbookBlobToSingleSheet, prepareCustomerWorkbookForImport } from "../utils/customerWorkbook.utils";

const workbookSheets = ["Customer Data"];

function CustomerImportFlyout({ isOpen, onClose, onImported }) {
  const fileInputRef = useRef(null);
  const preparedFileCacheRef = useRef({ source: null, prepared: null });
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [importStage, setImportStage] = useState("");
  const [result, setResult] = useState(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [templateDownloading, setTemplateDownloading] = useState(false);

  const fileName = useMemo(() => file?.name || "No file selected", [file]);

  const handleClose = () => {
    if (importing) return;
    setFile(null);
    setUploadProgress(0);
    setImportStage("");
    setResult(null);
    setPreviewReady(false);
    preparedFileCacheRef.current = { source: null, prepared: null };
    onClose?.();
  };

  const handleTemplateDownload = async () => {
    setTemplateDownloading(true);
    const [response, productsResponse] = await Promise.all([
      downloadCustomerImportTemplate(),
      getCustomerProductOptions(),
    ]);
    if (!response?.success) {
      setTemplateDownloading(false);
      toast.error(response?.message || "Unable to download import template.");
      return;
    }
    try {
      const data = await convertLegacyWorkbookBlobToSingleSheet(
        response.data,
        productsResponse?.success ? productsResponse.data || [] : [],
      );
      if (!downloadBlobResponse({ ...response, data, headers: {} }, "customer-import-template.xlsx")) {
        throw new Error("Unable to download import template.");
      }
    } catch (error) {
      toast.error(error.message || "Unable to prepare the one-sheet import template.");
    } finally {
      setTemplateDownloading(false);
    }
  };

  const handleImport = async (mode = "preview") => {
    if (!file) {
      toast.error("Please select customer Excel file.");
      return;
    }

    setImporting(true);
    setUploadProgress(0);
    setImportStage("Validating workbook...");
    let preparedFile = preparedFileCacheRef.current.source === file
      ? preparedFileCacheRef.current.prepared
      : null;
    if (!preparedFile) {
      try {
        preparedFile = await prepareCustomerWorkbookForImport(file);
        preparedFileCacheRef.current = { source: file, prepared: preparedFile };
      } catch (error) {
        setImporting(false);
        setImportStage("");
        toast.error(error.message || "Invalid customer workbook.");
        return;
      }
    }
    setImportStage("Uploading file...");
    const res = await importCustomerWorkbook({
      file: preparedFile,
      mode,
      onUploadProgress: (progressEvent) => {
        if (!progressEvent.total) return;
        const nextProgress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(Math.min(nextProgress, 100));
        if (nextProgress >= 100) {
          setImportStage("Processing file...");
        }
      },
    });
    setImporting(false);

    if (!res.success) {
      setImportStage("");
      toast.error(res.message || "Unable to import customers.");
      return;
    }

    setUploadProgress(100);
    const isPreview = mode === "preview";
    setImportStage(isPreview ? "Preview ready" : "Import complete");
    setResult(res);
    setPreviewReady(isPreview);
    toast.success(res.message || (isPreview ? "Import preview generated." : "Customers imported successfully."));
    if (!isPreview) onImported?.();
  };

  return (
    <FlyoutPanel
        panelClassName="module-illustrated-flyout"
        illustration={<ModuleFlyoutIllustration moduleKey="customerImport" />}
      isOpen={isOpen}
      onClose={handleClose}
      title="Import Customer Data"
      subtitle="Download the Excel template, fill customer data, then upload it here."
      closeButton={
        <button className="flyout-close" onClick={handleClose} aria-label="Close import panel">
          <X size={18} />
        </button>
      }
      footer={
        <>
          <ActionButton disabled={importing} variant="flyoutSecondary" onClick={handleClose}>
            Cancel
          </ActionButton>
          <ActionButton disabled={importing || !file} variant="flyoutPrimary" onClick={() => handleImport(previewReady ? "commit" : "preview")}>
            {importing ? <Spinner /> : <Upload size={16} />}
            {previewReady ? "Apply Changes" : "Preview Import"}
          </ActionButton>
        </>
      }
    >
      <div className="customer-import-shell">
        <section className="customer-import-card customer-import-template-card">
          <span className="customer-import-icon">
            <FileSpreadsheet size={20} />
          </span>
          <div>
            <h3>Customer Excel Template</h3>
            <p>Use this exact format for importing customers into database.</p>
          </div>
          <ActionButton disabled={templateDownloading} variant="ghostPrimary" onClick={handleTemplateDownload}>
            {templateDownloading ? <Spinner /> : <Download size={15} />}
            {templateDownloading ? "Downloading..." : "Download"}
          </ActionButton>
        </section>

        <section className="customer-import-card">
          <div className="customer-import-upload-head">
            <div>
              <h3>Upload Filled Excel</h3>
              <p>Accepted file types: .xlsx, .xls</p>
            </div>
          </div>

          <button type="button" className="customer-import-dropzone" onClick={() => fileInputRef.current?.click()}>
            <Upload size={22} />
            <strong>{fileName}</strong>
            <span>Click to choose the customer import file</span>
          </button>

          <input
            ref={fileInputRef}
            className="sr-only"
            type="file"
            accept=".xlsx,.xls"
            onChange={(event) => {
              setFile(event.target.files?.[0] || null);
              setUploadProgress(0);
              setImportStage("");
              setResult(null);
              setPreviewReady(false);
              preparedFileCacheRef.current = { source: null, prepared: null };
            }}
          />
        </section>

        {(importing || uploadProgress > 0) && (
          <section className="customer-import-progress" aria-live="polite">
            <div className="customer-import-progress-head">
              <span>{importStage || "Preparing import..."}</span>
              <strong>{uploadProgress}%</strong>
            </div>
            <div className="customer-import-progress-track">
              <span style={{ width: `${uploadProgress}%` }} />
            </div>
          </section>
        )}

        <section className="customer-import-columns">
          <h3>Editable Data Sheet</h3>
          <div>
            {workbookSheets.map((sheet) => (
              <span key={sheet} className="required">
                {sheet}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Keep one row per customer. Enter multiple contacts and products in their respective comma-separated columns, then upload the same file.
          </p>
        </section>

        {result && (
          <section className="customer-import-result">
            <div>
              <span>Inserted</span>
              <strong>{result.inserted || 0}</strong>
            </div>
            <div>
              <span>Updated</span>
              <strong>{result.updated || 0}</strong>
            </div>
            <div>
              <span>Unchanged</span>
              <strong>{result.unchanged || 0}</strong>
            </div>
            <div>
              <span>Skipped</span>
              <strong>{result.skipped || 0}</strong>
            </div>
            {!!result.errors?.length && (
              <ul>
                {result.errors.slice(0, 5).map((error, index) => (
                  <li key={`${error.sheet || "sheet"}-${error.row || index}-${error.message}`}>
                    {error.sheet ? `${error.sheet} - ` : ""}Row {error.row}: {error.message}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>
    </FlyoutPanel>
  );
}

export default CustomerImportFlyout;
