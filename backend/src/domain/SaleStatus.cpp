#include "crm/domain/SaleStatus.hpp"

#include <stdexcept>

using namespace std;

namespace crm {

string saleStatusToString(const SaleStatus status)
{
    switch (status) {
    case SaleStatus::Contact:
        return "contacto";
    case SaleStatus::Negotiation:
        return "negociacion";
    case SaleStatus::Won:
        return "ganada";
    case SaleStatus::Lost:
        return "perdida";
    }

    throw invalid_argument("Estado de venta desconocido");
}

SaleStatus saleStatusFromString(const string_view status)
{
    if (status == "contacto") {
        return SaleStatus::Contact;
    }
    if (status == "negociacion") {
        return SaleStatus::Negotiation;
    }
    if (status == "ganada") {
        return SaleStatus::Won;
    }
    if (status == "perdida") {
        return SaleStatus::Lost;
    }

    throw invalid_argument("Estado de venta desconocido: " + string(status));
}

bool isClosed(const SaleStatus status)
{
    return status == SaleStatus::Won || status == SaleStatus::Lost;
}

}  // namespace crm
