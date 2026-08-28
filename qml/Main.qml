import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

ApplicationWindow {
    id: window

    width: 900
    height: 600
    visible: true
    title: qsTr("CRM Multiplataforma")

    ColumnLayout {
        anchors.centerIn: parent
        spacing: 16

        Label {
            Layout.alignment: Qt.AlignHCenter
            text: qsTr("CRM Multiplataforma")
            font.pixelSize: 30
            font.bold: true
        }

        Label {
            Layout.alignment: Qt.AlignHCenter
            text: qsTr("Proyecto C++/Qt iniciado")
            font.pixelSize: 18
        }

        Label {
            Layout.alignment: Qt.AlignHCenter
            text: qsTr("Próximo paso: configurar el entorno de desarrollo")
        }
    }
}
