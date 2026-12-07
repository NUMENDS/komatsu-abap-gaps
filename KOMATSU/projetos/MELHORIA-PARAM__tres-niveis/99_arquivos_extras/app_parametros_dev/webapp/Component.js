sap.ui.define(
    ["sap/suite/ui/generic/template/lib/AppComponent", "sap/ui/model/odata/v2/ODataModel"],
    function (Component, ODataModel) {
        "use strict";

        // The smart template copies its own init onto the component instance, so an
        // init override on this subclass never runs. Defaults are applied on the
        // OData model itself, before the create form is bound.
        if (!ODataModel.prototype.__rangeDefaults) {
            var fnCreateEntry = ODataModel.prototype.createEntry;
            ODataModel.prototype.createEntry = function (sPath, mParameters) {
                var oContext = fnCreateEntry.apply(this, arguments);
                if (!oContext) {
                    return oContext;
                }
                var oData = oContext.getObject() || {};
                var sContextPath = oContext.getPath() || "";
                var sCheck = (typeof sPath === "string" ? sPath : "") + sContextPath;
                if (sCheck.indexOf("ZXX_C_CONS_INT") >= 0 || sCheck.indexOf("to_inter") >= 0 ||
                        (Object.prototype.hasOwnProperty.call(oData, "Sign") &&
                            Object.prototype.hasOwnProperty.call(oData, "Opti") &&
                            Object.prototype.hasOwnProperty.call(oData, "Low"))) {
                    if (!oData.Sign) {
                        this.setProperty(sContextPath + "/Sign", "I");
                    }
                    if (!oData.Opti) {
                        this.setProperty(sContextPath + "/Opti", "EQ");
                    }
                }
                return oContext;
            };
            ODataModel.prototype.__rangeDefaults = true;
        }

        return Component.extend("br.numen.appparametrosdev.Component", {
            metadata: {
                manifest: "json"
            }
        });
    }
);
